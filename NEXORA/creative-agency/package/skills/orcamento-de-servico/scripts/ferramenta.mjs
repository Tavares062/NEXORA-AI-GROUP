import { arredondar, exigir, linhaDeComando, numero } from "./base.mjs";

export function executar(entrada) {
  exigir(entrada, { horas: "horas", tarifa: "tarifa por hora autorizada, em euros", escopo: "escopo", exclusoes: "exclusões" });
  const horas = numero(entrada.horas, "Horas", { acimaDe: 0 });
  const tarifa = numero(entrada.tarifa, "Tarifa", { min: 0 });
  const custos = (entrada.custos ?? []).map((custo) => ({ item: custo.item, valor: arredondar(numero(custo.valor, `Custo de ${custo.item}`, { min: 0 })) }));
  const desconto = numero(entrada.desconto ?? 0, "Desconto", { min: 0, max: 100 });
  const servico = arredondar(horas * tarifa);
  const subtotal = arredondar(custos.reduce((soma, custo) => soma + custo.valor, servico));
  const valorDoDesconto = arredondar(subtotal * desconto / 100);
  const pendencias = [];
  if (!entrada.imposto) pendencias.push("regra de imposto");
  if (desconto > 0 && !entrada.descontoAprovadoPor) pendencias.push("quem aprovou o desconto");
  return { estadoDaProposta: "rascunho", itens: [{ item: `Serviço: ${horas} h a ${tarifa} euros`, valor: servico }, ...custos],
    subtotal, desconto: { percentual: desconto, valor: valorDoDesconto }, total: arredondar(subtotal - valorDoDesconto), moeda: "EUR",
    imposto: entrada.imposto ?? "pendente", escopo: entrada.escopo, exclusoes: entrada.exclusoes, pendencias,
    limite: "Não assume compromisso nem prazo. O envio depende do proprietário." };
}

linhaDeComando(import.meta.url, executar);
