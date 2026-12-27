import { exigir, linhaDeComando } from "./base.mjs";

function lerCsv(texto, separador) {
  const linhas = [];
  let campo = "", linha = [], aspas = false, numero = 1, inicio = 1;
  const fechar = () => { linha.push(campo); campo = ""; };
  const fecharLinha = () => { fechar(); if (linha.length > 1 || linha[0] !== "") linhas.push({ numero: inicio, campos: linha }); linha = []; };
  for (let i = 0; i < texto.length; i += 1) {
    const c = texto[i];
    if (c === "\n") numero += 1;
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i += 1; }
      else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"' && campo === "") aspas = true;
    else if (c === separador) fechar();
    else if (c === "\n") { fecharLinha(); inicio = numero; }
    else if (c !== "\r") campo += c;
  }
  if (aspas) throw new Error("Há aspas abertas sem fechamento na tabela");
  if (campo !== "" || linha.length > 0) fecharLinha();
  return linhas;
}

export function executar(entrada) {
  exigir(entrada, { csv: "amostra fictícia da tabela, em CSV", cabecalho: "cabeçalho esperado", identificador: "coluna de identificador" });
  if (!entrada.cabecalho.includes(entrada.identificador)) throw new Error("O identificador precisa estar no cabeçalho esperado");
  const [topo, ...linhas] = lerCsv(entrada.csv.replace(/^\uFEFF/, ""), entrada.separador ?? ",");
  if (!topo) throw new Error("A tabela está vazia");
  const erros = [];
  const erro = (linha, coluna, motivo, correcao) => erros.push({ linha, coluna, motivo, correcao });
  const colunas = topo.campos.map((nome) => nome.trim());
  for (const nome of entrada.cabecalho) if (!colunas.includes(nome)) erro(topo.numero, nome, "coluna ausente", "incluir a coluna");
  colunas.forEach((nome, i) => {
    if (!entrada.cabecalho.includes(nome)) erro(topo.numero, nome, "coluna não prevista", "remover ou aprovar a coluna");
    if (colunas.indexOf(nome) !== i) erro(topo.numero, nome, "coluna repetida", "manter só uma");
  });
  const posicao = colunas.indexOf(entrada.identificador);
  const vistos = new Map();
  for (const { numero, campos } of linhas) {
    if (campos.length !== colunas.length) erro(numero, null, `tem ${campos.length} campos e o cabeçalho tem ${colunas.length}`, "conferir separadores e aspas");
    if (posicao < 0) continue;
    const id = (campos[posicao] ?? "").trim();
    if (!id) erro(numero, entrada.identificador, "identificador vazio", "preencher com o valor de origem");
    else if (vistos.has(id)) erro(numero, entrada.identificador, `identificador ${id} já usado na linha ${vistos.get(id)}`, "decidir qual linha vale");
    else vistos.set(id, numero);
  }
  const bloqueios = [];
  if (!entrada.permissoes?.leitura?.length) bloqueios.push("quem pode ler a tabela");
  if (!entrada.permissoes?.alteracao?.length) bloqueios.push("quem pode alterar a tabela");
  if (!entrada.copiaDeSeguranca) bloqueios.push("cópia de segurança e forma de recuperar");
  return { erros, bloqueios, contagem: { linhas: linhas.length, identificadoresUnicos: vistos.size, erros: erros.length },
    podeImportar: erros.length === 0 && bloqueios.length === 0, limite: "A tabela original não foi alterada." };
}

linhaDeComando(import.meta.url, executar);
