import { arredondar, exigir, linhaDeComando } from "./base.mjs";

const simples = (texto) => texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const palavras = (texto) => ` ${simples(texto).replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;

export function executar(entrada) {
  exigir(entrada, { respostas: "respostas anônimas, uma por linha", temas: "temas, cada um com suas palavras-chave" });
  const linhas = (Array.isArray(entrada.respostas) ? entrada.respostas : String(entrada.respostas).split(/\r?\n/))
    .map((linha) => String(linha).trim()).filter(Boolean);
  if (linhas.length === 0) exigir({}, { respostas: "respostas anônimas, uma por linha" });
  const pessoais = linhas.flatMap((linha, i) => (/[^\s@]+@[^\s@]+\.[^\s@]+|\+?\d[\d\s().-]{7,}\d/.test(linha) ? [i + 1] : []));
  if (pessoais.length > 0) throw new Error(`As linhas ${pessoais.join(", ")} parecem ter e-mail ou telefone. Anonimize antes de analisar`);
  const temas = Object.entries(entrada.temas);
  if (temas.length === 0) exigir({}, { temas: "temas, cada um com suas palavras-chave" });
  const marcadas = linhas.map((linha) => temas.filter(([, chaves]) => chaves.some((chave) => palavras(linha).includes(palavras(chave)))).map(([tema]) => tema));
  const tabela = temas.map(([tema]) => {
    const contagem = marcadas.filter((achados) => achados.includes(tema)).length;
    return { tema, contagem, percentual: arredondar(contagem / linhas.length * 100, 1) };
  }).sort((a, b) => b.contagem - a.contagem);
  const semTema = linhas.filter((_, i) => marcadas[i].length === 0);
  const varios = marcadas.filter((achados) => achados.length > 1).length;
  const maior = tabela[0];
  const empate = tabela.filter((linha) => linha.contagem === maior.contagem).map((linha) => linha.tema);
  return { tabela, amostra: linhas.length, semTema, respostasComVariosTemas: varios,
    avisos: [
      ...(varios > 0 ? ["Os percentuais somam mais de 100% porque há respostas com vários temas."] : []),
      ...(linhas.length < 30 ? ["Amostra pequena: não representa o mercado."] : []),
      ...(entrada.pergunta ? [] : ["A pergunta feita não foi informada, então o contexto das respostas é desconhecido."]),
    ],
    hipotese: maior.contagem > 0 ? `Hipótese, não fato: ${empate.join(" e ")} ${empate.length > 1 ? "são os temas que mais pesam" : "é o tema que mais pesa"} para este público.` : "Nenhum tema apareceu nas respostas.",
    perguntaNeutra: maior.contagem > 0 ? `Como foi a sua experiência com ${maior.tema}?` : "O que foi mais importante na sua experiência?" };
}

linhaDeComando(import.meta.url, executar);
