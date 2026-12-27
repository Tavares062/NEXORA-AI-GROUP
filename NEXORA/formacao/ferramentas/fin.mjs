import { arredondar, exigir, linhaDeComando, numero } from "./base.mjs";

export function executar(entrada) {
  exigir(entrada, { preco: "preço de venda, em euros", custoVariavel: "custo variável por unidade, em euros", custoFixo: "custo fixo mensal, em euros" });
  const preco = numero(entrada.preco, "Preço", { acimaDe: 0 });
  const variavel = numero(entrada.custoVariavel, "Custo variável", { min: 0 });
  const fixo = numero(entrada.custoFixo, "Custo fixo", { min: 0 });
  // Em milésimos de centavo, para 0,3 - 0,1 não virar 0,19999.
  const contribuicao = arredondar(preco - variavel, 5);
  if (contribuicao <= 0) {
    return { viavel: false, contribuicaoPorUnidade: contribuicao, unidades: null, receita: null,
      motivo: "Cada venda não cobre o próprio custo variável, então nenhum volume paga o custo fixo." };
  }
  const exato = arredondar(fixo / contribuicao, 8);
  const unidades = Math.ceil(exato);
  return { viavel: true, unidades, receita: arredondar(unidades * preco), contribuicaoPorUnidade: contribuicao, unidadesSemArredondar: exato,
    conta: `${fixo} / (${preco} - ${variavel}) = ${exato}`, sobra: arredondar(unidades * contribuicao - fixo),
    limite: "É uma simulação, não um parecer fiscal." };
}

linhaDeComando(import.meta.url, executar);
