// Copia para os dois pacotes o que nasce nesta pasta: ferramentas, memória e habilidades comuns.
// `--conferir` só acusa diferenças, sem gravar.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const ler = (...partes) => readFileSync(path.join(aqui, ...partes), "utf8");

export const catalogo = JSON.parse(ler("catalogo.json")).itens;
export const PACOTES = { Principal: path.join(aqui, "../main-office/package"), "Agência": path.join(aqui, "../creative-agency/package") };
export const HABILIDADES = {
  dev: "esquema-de-dados", ux: "contraste-de-cores", com: "parametros-de-campanha", fin: "ponto-de-equilibrio",
  qa: "matriz-de-testes", lab: "priorizacao-de-experimentos", director: "cronograma-de-producao", research: "analise-de-respostas",
  strategist: "funil-de-conversao", copywriter: "revisao-de-anuncios", video: "legendas-com-tempo", motion: "quadros-de-animacao",
  carousel: "divisao-em-slides", web: "pagina-de-demonstracao", social: "calendario-de-conteudo", traffic: "simulador-de-midia",
  sales: "orcamento-de-servico", it: "validador-de-tabela",
};
export const COMUNS = readdirSync(path.join(aqui, "habilidades")).sort();

export function arquivos() {
  const saida = new Map();
  for (const item of catalogo) {
    const pacote = PACOTES[item.escritorio];
    const scripts = path.join(pacote, "skills", HABILIDADES[item.id], "scripts");
    saida.set(path.join(scripts, "ferramenta.mjs"), ler("ferramentas", `${item.id}.mjs`));
    saida.set(path.join(scripts, "base.mjs"), ler("ferramentas", "base.mjs"));
    saida.set(path.join(pacote, "agents", item.id, "MEMORY.md"),
      `# Memória de ${item.nome}\n\nFormação do catálogo NEXORA V5.1. O que você aprender depois fica em \`memoria/aprendizados.jsonl\`.\n\n${item.memoria}\n`);
  }
  for (const pacote of Object.values(PACOTES)) {
    for (const nome of COMUNS) {
      for (const arquivo of readdirSync(path.join(aqui, "habilidades", nome), { recursive: true, withFileTypes: true })) {
        if (!arquivo.isFile()) continue;
        const origem = path.join(arquivo.parentPath, arquivo.name);
        saida.set(path.join(pacote, "skills", nome, path.relative(path.join(aqui, "habilidades", nome), origem)), readFileSync(origem, "utf8"));
      }
    }
  }
  return saida;
}

export function diferencas() {
  return [...arquivos()].filter(([destino, conteudo]) => {
    try { return readFileSync(destino, "utf8") !== conteudo; } catch { return true; }
  }).map(([destino]) => path.relative(aqui, destino));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const mudou = diferencas();
  if (process.argv.includes("--conferir")) {
    if (mudou.length > 0) { console.error(`Rode node NEXORA/formacao/montar.mjs. Diferentes: ${mudou.join(", ")}`); process.exitCode = 1; }
  } else {
    for (const [destino, conteudo] of arquivos()) { mkdirSync(path.dirname(destino), { recursive: true }); writeFileSync(destino, conteudo); }
    console.log(`${mudou.length} arquivos atualizados`);
  }
}
