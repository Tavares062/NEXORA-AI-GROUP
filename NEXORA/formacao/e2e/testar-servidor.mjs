// Instala os dois escritórios em um servidor DESCARTÁVEL e testa os 18 agentes, sem usar IA.
//   node testar-servidor.mjs instalar  -> importa, liga os limites e testa cada agente
//   node testar-servidor.mjs reabrir   -> depois de reiniciar o servidor, confere a memória
import assert from "node:assert/strict";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { activateLimits } from "../../creative-agency/activate-limits.mjs";
import { HABILIDADES, PACOTES, catalogo } from "../montar.mjs";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.PAPERCLIP_API_URL ?? "http://127.0.0.1:3100";
const arquivo = process.env.NEXORA_EVIDENCIAS ?? "evidencias.json";
// Quem cada agente procura no teste, dentro do próprio escritório.
const PARES = { dev: "qa", ux: "dev", com: "fin", fin: "com", qa: "dev", lab: "fin", director: "copywriter", research: "strategist",
  strategist: "research", copywriter: "strategist", video: "motion", motion: "video", carousel: "copywriter", web: "it", social: "carousel",
  traffic: "strategist", sales: "director", it: "web" };

const api = async (metodo, caminho, corpo) => {
  const resposta = await fetch(`${base}/api${caminho}`, { method: metodo, headers: { "content-type": "application/json" }, body: corpo && JSON.stringify(corpo) });
  if (!resposta.ok) throw new Error(`${metodo} ${caminho}: ${resposta.status} ${(await resposta.text()).slice(0, 800)}`);
  return resposta.json();
};
const porId = Object.fromEntries(catalogo.map((item) => [item.id, item]));
const exemplo = (id) => JSON.parse(/```json\n([\s\S]*?)```/.exec(readFileSync(path.join(PACOTES[porId[id].escritorio], "skills", HABILIDADES[id], "SKILL.md"), "utf8"))[1]);
const palavra = (id) => `Palavra de teste do agente ${id}: jacarandá-${id}.`;
const roteiro = (dados) => `Tarefa de teste.\n\n\`\`\`json\n${JSON.stringify(dados)}\n\`\`\``;

async function liberar(id) {
  let agente;
  for (let i = 0; i < 90; i += 1) {
    agente = await api("GET", `/agents/${id}`);
    if (["idle", "active"].includes(agente.status)) return agente;
    // O servidor confere a configuração antes de aceitar a liberação.
    if (agente.lifecycleState === "paused") await api("POST", `/agents/${id}/resume`, {});
    await new Promise((ok) => setTimeout(ok, 1000));
  }
  throw new Error(`${agente.name} não foi liberado: ${agente.status}, ${agente.lifecycleState}, ${JSON.stringify(agente.lifecycleOperation)}`);
}
async function esperar(id, agente) {
  for (let i = 0; i < 180; i += 1) {
    const tarefa = await api("GET", `/issues/${id}`);
    if (tarefa.status === "done") return tarefa;
    if (tarefa.status === "cancelled" || (await api("GET", `/agents/${agente.id}`)).status === "error") break;
    await new Promise((ok) => setTimeout(ok, 1000));
  }
  const execucoes = await api("GET", `/companies/${agente.companyId}/heartbeat-runs?agentId=${agente.id}`);
  throw new Error(`Não terminou: ${JSON.stringify(execucoes.slice(0, 2).map((e) => [e.id, e.status, e.error]))}`);
}
async function tarefa(agente, assunto, dados) {
  // O servidor junta tarefas iguais criadas ao mesmo tempo: o nome as separa.
  const titulo = `${agente.name}: ${assunto}`;
  const criada = await api("POST", `/companies/${agente.companyId}/issues`, { title: titulo, description: roteiro(dados), status: "todo", assigneeAgentId: agente.id });
  const final = await esperar(criada.id, agente);
  const entrega = JSON.parse((await api("GET", `/issues/${criada.id}/documents/entrega`)).body);
  assert.equal(entrega.agente, agente.name, "outro agente fez a tarefa");
  return { tarefa: final.identifier, ...entrega };
}
const emGrupos = async (itens, tamanho, fazer) => {
  const saida = [];
  for (let i = 0; i < itens.length; i += tamanho) saida.push(...await Promise.all(itens.slice(i, i + tamanho).map(fazer)));
  return saida;
};

async function instalar() {
  const agentes = {};
  const empresas = {};
  for (const [escritorio, pacote] of Object.entries(PACOTES)) {
    const files = Object.fromEntries(readdirSync(pacote, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
      .map((f) => { const inteiro = path.join(f.parentPath, f.name); return [path.relative(pacote, inteiro), readFileSync(inteiro, "utf8")]; }));
    const importado = await api("POST", "/companies/import", { source: { type: "inline", files }, include: { company: true, agents: true, projects: true, issues: true, skills: true },
      target: { mode: "new_company" }, collisionStrategy: "rename" });
    const companyId = importado.company.id;
    const office = JSON.parse(readFileSync(path.join(pacote, "../office.json"), "utf8"));
    const limites = await activateLimits({ request: api, companyId, companyBudgetCents: office.policy.companyBudgetCents });
    empresas[escritorio] = { id: companyId, nome: importado.company.name, limites, avisos: importado.warnings };
    for (const agente of await api("GET", `/companies/${companyId}/agents`)) {
      const id = agente.metadata.nexoraAgentKey;
      await api("PATCH", `/agents/${agente.id}`, { adapterConfig: { engine: "cli", command: path.join(aqui, "substituto/claude") } });
      agentes[id] = liberar(agente.id);
    }
  }
  assert.equal(Object.keys(agentes).length, 18);
  for (const id of Object.keys(agentes)) agentes[id] = await agentes[id];

  const testar = async (item) => {
    const { id } = item;
    const agente = agentes[id];
    const provas = { id, nome: item.nome, cargo: agente.title, escritorio: item.escritorio, ferramenta: item.ferramenta, testes: {} };
    const teste = async (nome, fazer) => {
      try { provas.testes[nome] = { passou: true, ...await fazer() }; } catch (erro) {
        provas.testes[nome] = { passou: false, erro: erro.message };
        console.error(`${id}, ${nome}: ${erro.message.slice(0, 600)}`);
      }
    };
    let primeira;
    await teste("ferramenta", async () => {
      primeira = await tarefa(agente, `Usar ${item.ferramenta}`, { entrada: exemplo(id), lembrar: palavra(id) });
      assert.equal(primeira.ferramentas.length, 1, `ferramentas montadas: ${primeira.ferramentas}`);
      assert.ok(primeira.ferramentas[0].includes(HABILIDADES[id]));
      assert.equal(primeira.resultado.estado, "ok");
      return { tarefa: primeira.tarefa, execucao: primeira.execucao, resultado: primeira.resultado };
    });
    await teste("identidade", async () => {
      const [, , corpo] = readFileSync(path.join(PACOTES[item.escritorio], "agents", id, "AGENTS.md"), "utf8").split("---\n");
      assert.equal(primeira.agente, item.nome);
      assert.ok(primeira.instrucoes.includes(corpo.trim()), "o prompt recebido não é o do agente");
      assert.ok(primeira.formacao.includes(item.memoria), "a formação recebida não é a do agente");
      return { cargo: primeira.cargo, caracteresDoPrompt: corpo.trim().length };
    });
    await teste("memoria", async () => {
      assert.deepEqual(primeira.lembrancasNoInicio, []);
      const segunda = await tarefa(agente, "Lembrar em outra tarefa", {});
      assert.notEqual(segunda.execucao, primeira.execucao);
      assert.deepEqual(segunda.lembrancasNoInicio, [palavra(id)]);
      return { tarefa: segunda.tarefa, lembrou: segunda.lembrancasNoInicio };
    });
    await teste("dadosFaltando", async () => {
      const { tarefa: codigo, resultado } = await tarefa(agente, "Pedido sem dados", { entrada: {} });
      assert.equal(resultado.estado, "pendente");
      return { tarefa: codigo, faltas: resultado.faltas };
    });
    console.error(`${id}: ${Object.values(provas.testes).filter((t) => t.passou).length} de 4 testes individuais`);
    return provas;
  };
  const provas = await emGrupos(catalogo, 6, testar);

  await emGrupos(provas, 6, async (prova) => {
    const [agente, outro] = [agentes[prova.id], agentes[PARES[prova.id]]];
    try {
      const pedido = { para: outro.name, titulo: `Ajudar ${agente.name}`, pedido: roteiro({ entrada: exemplo(PARES[prova.id]), devolverPara: agente.name }), esperar: true };
      const final = await tarefa(agente, `Pedir ajuda a ${outro.name}`, { pedir: pedido });
      const primeiroPedido = JSON.parse((await api("GET", `/issues/${final.tarefa}/documents/pedido`)).body);
      assert.equal(final.resposta.agente, outro.name);
      assert.equal(final.resposta.resultado.estado, "ok");
      assert.equal(primeiroPedido.pedidoRepetido.tarefa.id, primeiroPedido.pedido.tarefa.id);
      assert.match(final.resposta.pedidoCircular.motivo, /já espera por esta tarefa/);
      prova.testes.comunicacao = { passou: true, tarefa: final.tarefa, subtarefa: primeiroPedido.pedido.tarefa.identificador, para: outro.name, repetidoRecusado: true, circularRecusado: true };
    } catch (erro) { prova.testes.comunicacao = { passou: false, erro: erro.message }; }
    console.error(`${prova.id}: comunicação ${prova.testes.comunicacao.passou ? "ok" : prova.testes.comunicacao.erro}`);
  });
  // A pede a B, B pede a C e C tenta pedir a B: os dois ficariam parados.
  const corrente = {};
  try {
    const { director, copywriter, strategist } = agentes;
    const final = await tarefa(director, "Corrente de três agentes", { pedir: { para: copywriter.name, titulo: "Escrever com o plano", esperar: true,
      pedido: roteiro({ pedir: { para: strategist.name, titulo: "Enviar o plano", esperar: true, pedido: roteiro({ entrada: exemplo("strategist"), devolverPara: copywriter.name }) } }) } });
    const { pedido } = JSON.parse((await api("GET", `/issues/${final.tarefa}/documents/pedido`)).body);
    const segunda = JSON.parse((await api("GET", `/issues/${pedido.tarefa.id}/documents/entrega`)).body);
    assert.equal(segunda.resposta.agente, strategist.name);
    assert.match(segunda.resposta.pedidoCircular.motivo, /já espera por esta tarefa/);
    Object.assign(corrente, { passou: true, tarefa: final.tarefa, circularRecusado: segunda.resposta.pedidoCircular.motivo });
  } catch (erro) { Object.assign(corrente, { passou: false, erro: erro.message }); }
  return { servidor: (await api("GET", "/health")).version, inicio: new Date().toISOString(), semIA: true, empresas, corrente, agentes: provas };
}

async function reabrir() {
  const evidencias = JSON.parse(readFileSync(arquivo, "utf8"));
  const agentes = Object.fromEntries((await Promise.all(Object.values(evidencias.empresas).map((e) => api("GET", `/companies/${e.id}/agents`)))).flat()
    .map((agente) => [agente.metadata.nexoraAgentKey, agente]));
  await emGrupos(evidencias.agentes, 6, async (prova) => {
    try {
      const { tarefa: codigo, lembrancasNoInicio } = await tarefa(agentes[prova.id], "Lembrar depois de reiniciar", {});
      assert.deepEqual(lembrancasNoInicio, [palavra(prova.id)]);
      prova.testes.memoriaDepoisDeReiniciar = { passou: true, tarefa: codigo, lembrou: lembrancasNoInicio };
    } catch (erro) { prova.testes.memoriaDepoisDeReiniciar = { passou: false, erro: erro.message }; }
  });
  return evidencias;
}

if (new URL(base).hostname !== "127.0.0.1" && new URL(base).hostname !== "localhost") throw new Error("Este teste só roda em um servidor local e descartável");
const evidencias = await { instalar, reabrir }[process.argv[2]]();
writeFileSync(arquivo, `${JSON.stringify(evidencias, null, 2)}\n`);
for (const prova of evidencias.agentes) {
  console.log(`${prova.id}: ${Object.entries(prova.testes).map(([nome, t]) => (t.passou ? `${nome} ok` : `${nome} FALHOU (${t.erro})`)).join(", ")}`);
}
console.log(`corrente de três agentes: ${evidencias.corrente.passou ? "ok" : `FALHOU (${evidencias.corrente.erro})`}`);
process.exitCode = evidencias.corrente.passou && evidencias.agentes.every((prova) => Object.values(prova.testes).every((t) => t.passou)) ? 0 : 1;
