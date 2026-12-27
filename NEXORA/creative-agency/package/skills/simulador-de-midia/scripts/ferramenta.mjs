import { arredondar, exigir, linhaDeComando, numero } from "./base.mjs";

export function executar(entrada) {
  exigir(entrada, { orcamento: "orçamento hipotético, em euros", custoPorClique: "custo por clique, em euros", conversao: "taxa de conversão, em %" });
  const orcamento = numero(entrada.orcamento, "Orçamento", { acimaDe: 0 });
  const custo = numero(entrada.custoPorClique, "Custo por clique", { acimaDe: 0 });
  const taxa = numero(entrada.conversao, "Conversão", { min: 0, max: 100 });
  const pioraDoCusto = numero(entrada.aumentoDoCusto ?? 25, "Aumento do custo", { acimaDe: 0 });
  const pioraDaTaxa = numero(entrada.quedaDaConversao ?? 25, "Queda da conversão", { acimaDe: 0, max: 100 });
  const cenario = (nome, custoPorClique, conversao) => {
    // Clique comprado é inteiro; a conversão é uma média esperada.
    const cliques = Math.floor(arredondar(orcamento / custoPorClique, 8));
    const conversoes = arredondar(cliques * conversao / 100);
    return { cenario: nome, custoPorClique: arredondar(custoPorClique, 4), conversao: arredondar(conversao, 4), cliques, conversoes,
      custoPorConversao: conversoes > 0 ? arredondar(orcamento / conversoes) : "não calculável" };
  };
  return { orcamento, tabela: [cenario("base", custo, taxa), cenario("conservador", custo * (1 + pioraDoCusto / 100), taxa * (1 - pioraDaTaxa / 100))],
    hipoteses: [`No conservador, o clique custa ${pioraDoCusto}% a mais e a conversão cai ${pioraDaTaxa}%.`],
    limite: "Nenhuma mídia foi comprada e o resultado não é garantido." };
}

linhaDeComando(import.meta.url, executar);
