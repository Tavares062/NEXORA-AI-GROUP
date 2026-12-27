import { arredondar, exigir, linhaDeComando, numero } from "./base.mjs";

export function executar(entrada) {
  exigir(entrada, { ideias: "ideias, com nome, impacto, confianca e horas" });
  const foraDaOrdem = [];
  const ordem = [];
  for (const [i, ideia] of entrada.ideias.entries()) {
    const nome = ideia.nome ?? `Ideia ${i + 1}`;
    const faltas = ["impacto", "confianca", "horas"].filter((campo) => ideia[campo] === undefined || ideia[campo] === null);
    if (faltas.length > 0) { foraDaOrdem.push({ nome, falta: faltas }); continue; }
    const impacto = numero(ideia.impacto, `Impacto de ${nome}`, { min: 1, max: 10 });
    const confianca = numero(ideia.confianca, `Confiança de ${nome}`, { min: 0, max: 100 });
    const horas = numero(ideia.horas, `Horas de ${nome}`, { acimaDe: 0 });
    ordem.push({ nome, impacto, confianca, horas, exato: impacto * confianca / 100 / horas });
  }
  ordem.sort((a, b) => b.exato - a.exato || a.horas - b.horas);
  const lista = ordem.map(({ exato, ...ideia }, i) => ({ posicao: i + 1, ...ideia, pontos: arredondar(exato, 4) }));
  if (lista.length === 0) exigir({}, Object.fromEntries(foraDaOrdem.map((ideia) => [ideia.nome, `${ideia.falta.join(", ")} de ${ideia.nome}`])));
  const { experiencia } = entrada;
  const pendencias = [];
  if (!experiencia?.metrica) pendencias.push(`métrica do teste gratuito de ${lista[0].nome}`);
  if (!experiencia?.criterioDeParada) pendencias.push(`critério de parada do teste de ${lista[0].nome}`);
  return { ordem: lista, foraDaOrdem, pendencias,
    experiencia: { ideia: lista[0].nome, custo: 0, limiteDeHoras: lista[0].horas,
      metrica: experiencia?.metrica ?? null, criterioDeParada: experiencia?.criterioDeParada ?? null },
    limite: "Os pontos apoiam a decisão. Não provam o resultado." };
}

linhaDeComando(import.meta.url, executar);
