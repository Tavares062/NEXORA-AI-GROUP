import { contar, exigir, linhaDeComando, numero } from "./base.mjs";

export function executar(entrada) {
  exigir(entrada, { texto: "texto base", publico: "público", telas: "número de telas", acao: "ação final" });
  const telas = numero(entrada.telas, "Número de telas", { min: 3, max: 20, inteiro: true });
  const hipotese = entrada.limite === undefined || entrada.limite === null;
  const limite = hipotese ? 150 : numero(entrada.limite, "Limite", { acimaDe: 0, inteiro: true });
  const ideias = [...new Intl.Segmenter("pt-BR", { granularity: "sentence" }).segment(entrada.texto)].map(({ segment }) => segment.trim()).filter(Boolean);
  const capa = entrada.capa ?? ideias[0];
  const miolo = entrada.capa ? ideias : ideias.slice(1);
  if (miolo.length !== telas - 2) {
    throw new Error(`O texto tem ${miolo.length} ideias além da capa e o pedido é de ${telas} telas. Com uma ideia por tela, use ${miolo.length + 2} telas ou ajuste o texto`);
  }
  const slides = [
    { tipo: "capa", texto: capa },
    ...miolo.map((texto) => ({ tipo: "ideia", texto })),
    { tipo: "ação", texto: entrada.acao },
  ].map((slide, i) => {
    const caracteres = contar(slide.texto);
    return { numero: i + 1, titulo: entrada.titulos?.[i] ?? null, ...slide, caracteres, cabe: caracteres <= limite };
  });
  const longos = slides.filter((slide) => !slide.cabe).map((slide) => slide.numero);
  return { slides, limite, origemDoLimite: hipotese ? "hipótese: 150, porque o limite não foi informado" : "informado",
    encurtar: longos, pronto: longos.length === 0 && !hipotese, limiteDeUso: "Todo texto veio do pedido. Nenhum fato novo foi criado." };
}

linhaDeComando(import.meta.url, executar);
