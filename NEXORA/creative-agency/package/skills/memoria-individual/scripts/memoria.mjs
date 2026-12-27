import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

const LIMITE_DE_TEXTO = 500;
const LIMITE_DE_ITENS = 300;
const PROIBIDO = [
  [/[^\s@]+@[^\s@]+\.[^\s@]+/, "um e-mail"],
  [/\+?\d[\d\s().-]{7,}\d/, "um telefone ou documento"],
  [/\b(sk|pk|ghp|gho|github_pat|xox[abp]|AKIA|AIza)[-_A-Za-z0-9]{8,}/, "uma credencial"],
  [/-----BEGIN|\beyJ[\w-]+\.[\w-]+\./, "uma credencial"],
  [/\b(senha|password|token|api[ _-]?key|chave de api|secret)\b\s*(é|e|=|:)\s*\S+/i, "uma credencial"],
];
const simples = (texto) => texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

function abrir() {
  const casa = process.env.AGENT_HOME;
  if (!casa || !path.isAbsolute(casa)) throw new Error("AGENT_HOME não está definido: esta execução não tem memória persistente");
  const arquivo = path.join(casa, "memoria", "aprendizados.jsonl");
  const itens = existsSync(arquivo) ? readFileSync(arquivo, "utf8").split("\n").filter(Boolean).map((linha) => JSON.parse(linha)) : [];
  const salvar = (novos) => {
    mkdirSync(path.dirname(arquivo), { recursive: true });
    // Troca de uma vez, para uma queda no meio não deixar a memória pela metade.
    writeFileSync(`${arquivo}.novo`, novos.map((item) => `${JSON.stringify(item)}\n`).join(""));
    renameSync(`${arquivo}.novo`, arquivo);
  };
  return { itens, salvar };
}

const comandos = {
  listar: ({ itens }) => ({ itens }),
  buscar: ({ itens }, termo) => {
    if (!termo) throw new Error("Informe o que buscar");
    const partes = simples(termo).split(" ");
    return { itens: itens.filter((item) => partes.every((parte) => simples(item.texto).includes(parte))) };
  },
  lembrar: ({ itens, salvar }, texto = "") => {
    const limpo = texto.replace(/\s+/g, " ").trim();
    if (!limpo) throw new Error("Informe o que lembrar");
    if (limpo.length > LIMITE_DE_TEXTO) throw new Error(`Resuma em até ${LIMITE_DE_TEXTO} caracteres`);
    // Datas são úteis na memória e não são telefones.
    const semDatas = limpo.replace(/\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}\/\d{1,2}\/\d{4}\b/g, "");
    const achado = PROIBIDO.find(([regra]) => regra.test(semDatas));
    if (achado) throw new Error(`Não guardei: o texto parece ter ${achado[1]}`);
    const id = createHash("sha256").update(simples(limpo)).digest("hex").slice(0, 10);
    const existente = itens.find((item) => item.id === id);
    if (existente) return { item: existente, novo: false };
    if (itens.length >= LIMITE_DE_ITENS) throw new Error("Memória cheia: esqueça o que não vale mais antes de guardar");
    const item = { id, texto: limpo, tarefa: process.env.PAPERCLIP_TASK_ID ?? null, em: new Date().toISOString() };
    salvar([...itens, item]);
    return { item, novo: true };
  },
  esquecer: ({ itens, salvar }, id) => {
    if (!itens.some((item) => item.id === id)) throw new Error(`Não há lembrança com o id ${id}`);
    salvar(itens.filter((item) => item.id !== id));
    return { esquecido: id };
  },
};

try {
  const [comando, ...resto] = process.argv.slice(2);
  if (!Object.hasOwn(comandos, comando ?? "")) throw new Error(`Use um destes comandos: ${Object.keys(comandos).join(", ")}`);
  console.log(JSON.stringify({ estado: "ok", ...comandos[comando](abrir(), resto.join(" ")) }, null, 2));
} catch (erro) {
  console.log(JSON.stringify({ estado: "erro", motivo: erro.message }, null, 2));
  process.exitCode = 2;
}
