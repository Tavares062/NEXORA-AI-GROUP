import { exigir, linhaDeComando } from "./base.mjs";

const padronizar = (texto) => String(texto).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function executar(entrada) {
  exigir(entrada, { campanha: "nome da campanha", canais: "canais, com nome e meio", cta: "chamada para ação", metrica: "métrica" });
  const campanha = padronizar(entrada.campanha);
  if (!campanha) throw new Error("O nome da campanha precisa ter letras ou números");
  let destino = null;
  if (entrada.destino) {
    if (!URL.canParse(entrada.destino) || !/^https?:$/.test(new URL(entrada.destino).protocol)) throw new Error("O destino precisa ser um endereço http ou https");
    destino = entrada.destino;
  }
  const faltas = {};
  const linhas = entrada.canais.map((canal, i) => {
    if (!canal.nome) faltas[i] = `nome do canal ${i + 1}`;
    else if (!canal.meio) faltas[i] = `meio do canal ${canal.nome}, como social, email ou cpc`;
    const origem = padronizar(canal.origem ?? canal.nome ?? "");
    const meio = padronizar(canal.meio ?? "");
    let endereco = null;
    if (destino) {
      const url = new URL(destino);
      for (const [chave, valor] of [["utm_source", origem], ["utm_medium", meio], ["utm_campaign", campanha]]) url.searchParams.set(chave, valor);
      endereco = url.href;
    }
    return { canal: canal.nome, origem, meio, campanha, cta: canal.cta ?? entrada.cta, metrica: canal.metrica ?? entrada.metrica, endereco };
  });
  exigir({}, faltas);
  const repetidas = [...new Set(linhas.map((linha) => linha.origem).filter((origem, i, todas) => !origem || todas.indexOf(origem) !== i))];
  if (repetidas.length > 0) throw new Error(`Cada canal precisa de uma origem distinta. Repetida ou vazia: ${repetidas.join(", ") || "vazia"}`);
  return { tabela: linhas, pendencias: destino ? [] : ["destino aprovado: nenhum endereço foi criado"],
    conferencia: { canais: entrada.canais.length, linhas: linhas.length, origensDistintas: new Set(linhas.map((linha) => linha.origem)).size } };
}

linhaDeComando(import.meta.url, executar);
