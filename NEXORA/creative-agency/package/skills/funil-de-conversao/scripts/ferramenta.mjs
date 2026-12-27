import { arredondar, exigir, linhaDeComando, numero } from "./base.mjs";

export function executar(entrada) {
  exigir(entrada, { periodo: "período dos dados, igual para os três números" });
  const total = {};
  for (const campo of ["visitas", "contatos", "vendas"]) {
    total[campo] = entrada[campo] === undefined || entrada[campo] === null ? null : numero(entrada[campo], campo, { min: 0, inteiro: true });
  }
  const etapas = [
    { etapa: "visita para contato", parte: "contatos", todo: "visitas" },
    { etapa: "contato para venda", parte: "vendas", todo: "contatos" },
    { etapa: "visita para venda", parte: "vendas", todo: "visitas" },
  ];
  const taxas = etapas.map(({ etapa, parte, todo }) => {
    const calculavel = total[parte] !== null && total[todo] > 0;
    if (calculavel && total[parte] > total[todo]) throw new Error(`Há mais ${parte} que ${todo}: confira se o período é o mesmo`);
    const exata = calculavel ? total[parte] / total[todo] * 100 : null;
    const meta = entrada.metas?.[etapa] ?? null;
    if (meta !== null) numero(meta, `Meta de ${etapa}`, { acimaDe: 0, max: 100 });
    return { etapa, taxa: calculavel ? arredondar(exata) : "não calculável", meta, exata };
  });
  // Sem meta não há base para apontar gargalo: a menor taxa pode ser normal no setor.
  const comparaveis = taxas.slice(0, 2).filter((linha) => linha.exata !== null && linha.meta !== null);
  const pior = [...comparaveis].sort((a, b) => a.exata / a.meta - b.exata / b.meta)[0];
  const gargalo = pior && pior.exata < pior.meta ? pior.etapa : null;
  const pendencias = Object.entries(total).filter(([, valor]) => valor === null).map(([campo]) => campo);
  if (comparaveis.length < 2) pendencias.push("metas ou histórico aprovado das duas primeiras etapas, para apontar o gargalo com segurança");
  return { periodo: entrada.periodo, taxas: taxas.map(({ exata, ...linha }) => linha), gargalo, pendencias,
    teste: gargalo ? { etapa: gargalo, metrica: `taxa de ${gargalo}`, referencia: pior.taxa, meta: pior.meta, prazo: entrada.prazoDoTeste ?? "pendente" } : null,
    limite: "Uma taxa mostra onde se perde gente, não a causa." };
}

linhaDeComando(import.meta.url, executar);
