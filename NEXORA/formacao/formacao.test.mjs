import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { COMUNS, HABILIDADES, PACOTES, catalogo, diferencas } from "./montar.mjs";

const pasta = (item) => path.join(PACOTES[item.escritorio], "skills", HABILIDADES[item.id]);
const instrucoes = (item) => readFileSync(path.join(PACOTES[item.escritorio], "agents", item.id, "AGENTS.md"), "utf8");
const exemplo = (item) => JSON.parse(/```json\n([\s\S]*?)```/.exec(readFileSync(path.join(pasta(item), "SKILL.md"), "utf8"))[1]);

function rodar(script, { args = [], entrada, env = {} } = {}) {
  const { stdout, stderr, status } = spawnSync(process.execPath, [script, ...args],
    { input: entrada === undefined ? "" : JSON.stringify(entrada), encoding: "utf8", env: { PATH: process.env.PATH, ...env } });
  assert.equal(stderr, "");
  return { ...JSON.parse(stdout), status };
}
const ferramenta = (id, entrada) => rodar(path.join(pasta(catalogo.find((item) => item.id === id)), "scripts/ferramenta.mjs"), { entrada });

test("o catálogo tem 18 agentes, 6 no principal e 12 na agência, com memórias de até 800 caracteres", () => {
  assert.equal(new Set(catalogo.map((item) => item.id)).size, 18);
  assert.equal(catalogo.filter((item) => item.escritorio === "Principal").length, 6);
  for (const item of catalogo) assert.ok(item.memoria.length <= 800, item.id);
  for (const [escritorio, pacote] of Object.entries(PACOTES)) {
    assert.deepEqual(readdirSync(path.join(pacote, "agents")).sort(), catalogo.filter((item) => item.escritorio === escritorio).map((item) => item.id).sort());
  }
});

test("os pacotes estão iguais à fonte", () => assert.deepEqual(diferencas(), []));

test("nenhum agente divide a ferramenta ou o texto de identidade com outro", () => {
  assert.equal(new Set(Object.values(HABILIDADES)).size, 18);
  assert.equal(new Set(catalogo.map((item) => instrucoes(item).split("---\n")[2].split("##")[0])).size, 18);
});

// Os números vêm da linha "Verificação" de cada memória do catálogo.
const casos = {
  dev: { erro: { nome: "X", campos: [{ nome: "a", tipo: "inteiro", obrigatorio: true, aceitaNulo: false, exemplo: "um" }] },
    confere: (r) => { assert.deepEqual(r.casos.map((c) => c.valido), [true, false]); assert.ok(r.casoInvalido.motivos.length > 0); } },
  ux: { erro: { pares: [{ texto: "preto", fundo: "#fff", tamanho: "normal" }] },
    confere: (r) => { assert.equal(r.tabela[0].antes.razao, 21); assert.ok(r.tabela.every((linha) => linha.depois.aprovado)); } },
  com: { erro: { campanha: "a", cta: "b", metrica: "c", canais: [{ nome: "Rede", meio: "social" }, { nome: "rede", meio: "social" }] },
    confere: (r) => assert.equal(r.conferencia.origensDistintas, r.conferencia.canais) },
  fin: { erro: { preco: "50", custoVariavel: 30, custoFixo: 1000 }, confere: (r) => assert.equal(r.unidades, 50) },
  qa: { erro: [], confere: (r) => { assert.equal(r.matriz[1].estado, "não executado"); assert.equal(r.parecer, "ainda não pode ser aprovado"); } },
  lab: { erro: { ideias: [{ nome: "a", impacto: 11, confianca: 50, horas: 1 }] }, confere: (r) => assert.equal(r.ordem.find((i) => i.impacto === 8).pontos, 1) },
  director: { erro: { objetivo: "x", inicio: "2027-01-04", prazo: "2027-01-20", etapas: [{ id: "a", horas: 1, depende: ["b"] }, { id: "b", horas: 1, depende: ["a"] }] },
    confere: (r) => { assert.equal(r.horasTotais, 36); assert.equal(r.cronograma[1].fim, "2027-01-07"); assert.equal(r.cronograma.at(-1).responsavel, "Fundador"); } },
  research: { erro: { respostas: ["fale com ana@exemplo.test"], temas: { a: ["b"] } }, confere: (r) => assert.deepEqual(r.tabela.map((t) => t.contagem), [2, 2]) },
  strategist: { erro: { periodo: "x", visitas: 1, contatos: 2, vendas: 0 }, confere: (r) => { assert.deepEqual(r.taxas.map((t) => t.taxa), [5, 10, 0.5]); assert.equal(r.gargalo, "contato para venda"); } },
  copywriter: { erro: { publico: "x", limite: 10, versoes: [{ titulo: "a", beneficio: "b", chamada: "c" }] }, confere: (r) => assert.ok(r.versoes.every((v) => v.pronta)) },
  video: { erro: { duracao: 2, cenas: [{ id: "a", inicio: 0, fim: 3 }], falas: [{ cena: "a", texto: "oi" }] },
    confere: (r) => { assert.match(r.srt, /^1\n00:00:00,000 --> /); assert.match(r.tempos, /^estimados/); assert.equal(r.cortes.length, 1); } },
  motion: { erro: { fps: 0, movimentos: [{ elemento: "a", segundos: 1, de: "a", para: "b", transicao: "c" }] }, confere: (r) => assert.equal(r.totalDeQuadros, 60) },
  carousel: { erro: { texto: "Uma ideia.", publico: "x", telas: 9, acao: "y" }, confere: (r) => { assert.equal(r.slides.length, 4); assert.ok(r.pronto); } },
  web: { erro: { titulo: "x", acao: "y", cor: "red", secoes: [{ titulo: "a" }] }, confere: (r) => { assert.match(r.html, /form-action 'none'/); assert.deepEqual(r.pendencias, []); } },
  social: { erro: { canal: "x", quantidade: 2, intervalo: 1, metrica: "y", temas: ["só um"] }, confere: (r) => assert.deepEqual(r.calendario.map((p) => p.data), ["2027-01-04", "2027-01-06", "2027-01-08", "2027-01-10"]) },
  traffic: { erro: { orcamento: 100, custoPorClique: 0, conversao: 2 }, confere: (r) => { assert.equal(r.tabela[0].cliques, 200); assert.equal(r.tabela[0].conversoes, 4); } },
  sales: { erro: { horas: 1, tarifa: 1, desconto: 200, escopo: ["a"], exclusoes: ["b"] }, confere: (r) => assert.equal(r.total, 315) },
  it: { erro: { csv: 'id\n"1', cabecalho: ["id"], identificador: "id" }, confere: (r) => { assert.equal(r.contagem.erros, 2); assert.equal(r.podeImportar, false); } },
};
for (const item of catalogo) {
  test(`${item.id}: ${item.ferramenta}`, () => {
    const certo = ferramenta(item.id, exemplo(item));
    assert.equal(certo.estado, "ok", certo.motivo);
    assert.equal(certo.status, 0);
    casos[item.id].confere(certo);
    const vazio = ferramenta(item.id, {});
    assert.equal(vazio.estado, "pendente");
    assert.ok(vazio.faltas.length > 0);
    assert.equal(vazio.status, 2);
    const errado = ferramenta(item.id, casos[item.id].erro);
    assert.equal(errado.estado, "erro", JSON.stringify(errado));
  });
}

test("as ferramentas não inventam o que falta nem escondem o que falhou", () => {
  assert.equal(ferramenta("fin", { preco: 10, custoVariavel: 10, custoFixo: 5 }).viavel, false);
  assert.equal(ferramenta("fin", { preco: 0.3, custoVariavel: 0.1, custoFixo: 1 }).unidades, 5);
  assert.equal(ferramenta("com", { campanha: "a", cta: "b", metrica: "c", canais: [{ nome: "Rede", meio: "social" }] }).tabela[0].endereco, null);
  assert.equal(ferramenta("strategist", { periodo: "x", visitas: 0, contatos: 0 }).taxas[0].taxa, "não calculável");
  assert.equal(ferramenta("strategist", { periodo: "x", visitas: 100, contatos: 1, vendas: 1 }).gargalo, null);
  assert.match(ferramenta("motion", { movimentos: [{ elemento: "a", segundos: 1, de: "a", para: "b", transicao: "c" }] }).taxa, /^hipótese/);
  assert.equal(ferramenta("social", { canal: "x", quantidade: 2, intervalo: 3, metrica: "y", temas: ["a", "b"] }).calendario[1].data, "dia 4");
  const anuncio = ferramenta("copywriter", { publico: "x", limite: 200, versoes: [{ titulo: "Resultado garantido", beneficio: "b", chamada: "c" }, { titulo: "a", beneficio: "b", chamada: "c" }] });
  assert.deepEqual(anuncio.versoes.map((v) => v.pronta), [false, true]);
  assert.doesNotMatch(ferramenta("web", { titulo: "<script>x</script>", acao: "a", secoes: [{ titulo: "b" }] }).html, /<script>x/);
});

test("a memória guarda, encontra, não repete, recusa segredos e é separada por agente", () => {
  const casas = [1, 2].map(() => mkdtempSync(path.join(tmpdir(), "nexora-memoria-")));
  const memoria = (casa, ...args) => rodar(path.join(PACOTES.Principal, "skills/memoria-individual/scripts/memoria.mjs"), { args, env: { AGENT_HOME: casa } });
  try {
    assert.equal(memoria(casas[0], "lembrar", "A marca usa verde desde 2027-01-04.").novo, true);
    assert.equal(memoria(casas[0], "lembrar", "a marca usa VERDE desde 2027-01-04.").novo, false);
    assert.equal(memoria(casas[0], "buscar", "marca").itens.length, 1);
    assert.equal(memoria(casas[1], "listar").itens.length, 0);
    for (const texto of ["fale com ana@exemplo.test", "a senha é abc123", "ligue para +55 62 99999-0000", "sk-abcdefghijkl"]) {
      assert.equal(memoria(casas[0], "lembrar", texto).estado, "erro", texto);
    }
    memoria(casas[0], "esquecer", memoria(casas[0], "listar").itens[0].id);
    assert.equal(memoria(casas[0], "listar").itens.length, 0);
    assert.equal(rodar(path.join(PACOTES.Principal, "skills/memoria-individual/scripts/memoria.mjs"), { args: ["listar"] }).estado, "erro");
  } finally {
    for (const casa of casas) rmSync(casa, { recursive: true, force: true });
  }
});

test("os dois pacotes têm as habilidades comuns e cada agente as usa", () => {
  for (const item of catalogo) {
    for (const nome of [...COMUNS, HABILIDADES[item.id]]) assert.match(instrucoes(item), new RegExp(`^  - ${nome}$`, "m"), item.id);
  }
});
