import { dia, exigir, iso, linhaDeComando, numero, somarDias } from "./base.mjs";

export function executar(entrada) {
  exigir(entrada, { temas: "temas", quantidade: "quantidade de posts", intervalo: "intervalo em dias", canal: "canal", metrica: "métrica ligada ao objetivo" });
  const quantidade = numero(entrada.quantidade, "Quantidade", { min: 1, max: 366, inteiro: true });
  const intervalo = numero(entrada.intervalo, "Intervalo", { min: 1, inteiro: true });
  const temas = entrada.temas.map((tema) => (typeof tema === "string" ? { nome: tema } : tema));
  if (new Set(temas.map((tema) => tema.nome)).size !== temas.length) throw new Error("Há temas repetidos");
  if (temas.length < 2 && quantidade > 1) throw new Error("Com um só tema, ele se repetiria em seguida. Informe pelo menos dois");
  const inicio = entrada.inicio ? dia(entrada.inicio, "Início") : null;
  const pendencias = inicio ? [] : ["data de início: o calendário usa dia 1, dia 2 e assim por diante"];
  const calendario = Array.from({ length: quantidade }, (_, i) => {
    const tema = temas[i % temas.length];
    const volta = Math.floor(i / temas.length);
    const legenda = tema.legendas?.[volta] ?? null;
    if (!legenda) pendencias.push(`legenda do post ${i + 1} (${tema.nome})`);
    return { post: i + 1, data: inicio ? iso(somarDias(inicio, intervalo * i)) : `dia ${1 + intervalo * i}`, canal: entrada.canal, tema: tema.nome,
      legenda, chamada: tema.chamada ?? entrada.chamada ?? null, metrica: tema.metrica ?? entrada.metrica, estado: "rascunho" };
  });
  return { calendario, pendencias, limite: "Nada foi publicado nem agendado." };
}

linhaDeComando(import.meta.url, executar);
