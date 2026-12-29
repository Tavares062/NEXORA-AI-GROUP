import { readFileSync } from "node:fs";

const simples = (texto) => String(texto ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

async function pedir(entrada) {
  const faltas = ["para", "titulo", "pedido"].filter((campo) => !String(entrada?.[campo] ?? "").trim());
  if (faltas.length > 0) return { estado: "pendente", faltas };
  const ambiente = Object.fromEntries(["API_URL", "API_KEY", "COMPANY_ID", "AGENT_ID", "RUN_ID", "TASK_ID"].map((nome) => {
    const valor = process.env[`PAPERCLIP_${nome}`];
    if (!valor) throw new Error(`PAPERCLIP_${nome} não está definido: use o script durante uma tarefa`);
    return [nome, valor];
  }));
  const api = async (metodo, caminho, corpo) => {
    const resposta = await fetch(`${ambiente.API_URL.replace(/\/+(api\/*)?$/, "")}/api${caminho}`, {
      method: metodo,
      headers: { authorization: `Bearer ${ambiente.API_KEY}`, "x-paperclip-run-id": ambiente.RUN_ID, "content-type": "application/json" },
      body: corpo && JSON.stringify(corpo),
    });
    if (!resposta.ok) throw new Error(`${metodo} ${caminho}: ${resposta.status} ${(await resposta.text()).slice(0, 300)}`);
    return resposta.json();
  };

  const agentes = (await api("GET", `/companies/${ambiente.COMPANY_ID}/agents`)).filter((agente) => agente.status !== "terminated");
  const destino = agentes.filter((agente) => simples(agente.name) === simples(entrada.para) || agente.metadata?.nexoraAgentKey === entrada.para);
  if (destino.length !== 1) throw new Error(`Não há um agente único chamado ${entrada.para}. Agentes: ${agentes.map((agente) => agente.name).join(", ")}`);
  const [para] = destino;
  if (para.id === ambiente.AGENT_ID) throw new Error("Não abra um pedido para você mesmo");

  // Quem espera por esta tarefa, direta ou indiretamente, não pode receber um pedido dela.
  // O Paperclip põe o pedido de uma subtarefa ao lado dela, então não basta subir pelas tarefas-mãe.
  const tarefa = await api("GET", `/issues/${ambiente.TASK_ID}`);
  const vistas = new Set([tarefa.id]);
  const fila = [tarefa];
  while (fila.length > 0) {
    const atual = fila.shift();
    for (const id of [atual.parentId, ...(atual.blocks ?? []).map((outra) => outra.id)]) {
      if (!id || vistas.has(id)) continue;
      if (vistas.size === 50) throw new Error("A cadeia de tarefas é longa demais. Leve ao proprietário");
      vistas.add(id);
      const outra = await api("GET", `/issues/${id}`);
      if (outra.assigneeAgentId === para.id && !["done", "cancelled"].includes(outra.status)) {
        throw new Error(`${para.name} já espera por esta tarefa em ${outra.identifier}. Responda aqui em vez de abrir outro pedido`);
      }
      fila.push(outra);
    }
  }

  // O pedido de uma subtarefa fica ao lado dela, então procura nos dois lugares.
  const lugares = [tarefa.id, tarefa.parentId].filter(Boolean).join(",");
  const pedidos = await api("GET", `/companies/${ambiente.COMPANY_ID}/issues?view=rows&assigneeAgentId=${para.id}&parentIds=${lugares}`);
  const existente = pedidos.find((outra) => outra.createdByAgentId === ambiente.AGENT_ID
    && outra.status !== "cancelled" && simples(outra.title) === simples(entrada.titulo));
  // A busca do servidor por título fica desligada porque junta pedidos iguais feitos a agentes diferentes.
  const pedido = existente ?? await api("POST", `/issues/${tarefa.id}/children`, {
    title: entrada.titulo.trim(), description: entrada.pedido.trim(), status: "todo", assigneeAgentId: para.id,
    blockParentUntilDone: entrada.esperar !== false, allowDuplicate: true,
  });
  return { estado: "ok", nova: !existente, tarefa: { id: pedido.id, identificador: pedido.identifier, status: pedido.status, para: para.name } };
}

let saida;
try {
  saida = await pedir(JSON.parse(readFileSync(process.argv[2] ?? 0, "utf8")));
} catch (erro) {
  saida = { estado: "erro", motivo: erro.message };
}
console.log(JSON.stringify(saida, null, 2));
process.exitCode = saida.estado === "ok" ? 0 : 2;
