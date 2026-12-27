import { exigir, linhaDeComando, numero } from "./base.mjs";

export function executar(entrada) {
  exigir(entrada, { movimentos: "movimentos, com elemento, segundos, de, para e transicao" });
  const hipotese = entrada.fps === undefined || entrada.fps === null;
  const fps = hipotese ? 30 : numero(entrada.fps, "Quadros por segundo", { acimaDe: 0, max: 240 });
  const faltas = {};
  let proximo = 0;
  const tabela = entrada.movimentos.map((movimento, i) => {
    for (const campo of ["elemento", "segundos", "de", "para", "transicao"]) {
      if (movimento[campo] === undefined || movimento[campo] === "") faltas[`${i}${campo}`] = `${campo} do movimento ${i + 1}`;
    }
    const segundos = movimento.segundos === undefined ? 0 : numero(movimento.segundos, `Segundos do movimento ${i + 1}`, { acimaDe: 0 });
    const inicio = movimento.inicio === undefined ? proximo : Math.round(numero(movimento.inicio, `Início do movimento ${i + 1}`, { min: 0 }) * fps);
    const quadros = Math.round(segundos * fps);
    if (segundos > 0 && quadros === 0) throw new Error(`O movimento ${i + 1} é curto demais para um quadro`);
    proximo = inicio + quadros;
    return { elemento: movimento.elemento, quadroInicial: inicio, quadroFinal: proximo, quadros, de: movimento.de, para: movimento.para, transicao: movimento.transicao };
  });
  exigir({}, faltas);
  return { fps, taxa: hipotese ? "hipótese: 30, porque a taxa não foi informada" : "informada", tabela,
    totalDeQuadros: Math.max(...tabela.map((linha) => linha.quadroFinal)),
    movimentoReduzido: tabela.map((linha) => ({ elemento: linha.elemento, quadro: linha.quadroInicial, posicao: linha.para, transicao: "sem movimento: aparece na posição final" })),
    limite: "É um plano, não a animação pronta." };
}

linhaDeComando(import.meta.url, executar);
