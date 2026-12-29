import { contar, exigir, linhaDeComando, numero } from "./base.mjs";

const LARGURA = 42; // Caracteres por linha de legenda, com até duas linhas por bloco.
const tempo = (ms) => {
  const parte = (valor, casas = 2) => String(valor).padStart(casas, "0");
  return `${parte(Math.floor(ms / 3_600_000))}:${parte(Math.floor(ms / 60_000) % 60)}:${parte(Math.floor(ms / 1000) % 60)},${parte(ms % 1000, 3)}`;
};

function quebrar(texto) {
  const linhas = [];
  for (const palavra of texto.trim().split(/\s+/)) {
    const atual = linhas.at(-1);
    if (atual !== undefined && contar(`${atual} ${palavra}`) <= LARGURA) linhas[linhas.length - 1] = `${atual} ${palavra}`;
    else linhas.push(palavra);
  }
  const blocos = [];
  for (let i = 0; i < linhas.length; i += 2) blocos.push(linhas.slice(i, i + 2).join("\n"));
  return blocos;
}

export function executar(entrada) {
  exigir(entrada, { duracao: "duração do vídeo, em segundos", cenas: "cenas, com id, inicio e fim em segundos", falas: "falas, com cena e texto" });
  const duracao = Math.round(numero(entrada.duracao, "Duração", { acimaDe: 0 }) * 1000);
  const cenas = entrada.cenas.map((cena) => ({ id: cena.id,
    inicio: Math.round(numero(cena.inicio, `Início da cena ${cena.id}`, { min: 0 }) * 1000),
    fim: Math.round(numero(cena.fim, `Fim da cena ${cena.id}`, { acimaDe: cena.inicio }) * 1000) })).sort((a, b) => a.inicio - b.inicio);
  if (new Set(cenas.map((cena) => cena.id)).size !== cenas.length) throw new Error("Há cenas com o mesmo id");
  cenas.forEach((cena, i) => {
    if (cena.fim > duracao) throw new Error(`A cena ${cena.id} passa da duração do vídeo`);
    if (i > 0 && cena.inicio < cenas[i - 1].fim) throw new Error(`A cena ${cena.id} começa antes do fim da cena ${cenas[i - 1].id}`);
  });
  const medidas = entrada.falas.filter((fala) => fala.inicio !== undefined && fala.fim !== undefined).length;
  if (medidas > 0 && medidas < entrada.falas.length) throw new Error("Informe início e fim de todas as falas, ou de nenhuma");
  const estimado = medidas === 0;

  const blocos = [];
  const distribuir = (textos, cena, inicio, fim) => {
    const letras = textos.map((texto) => contar(texto));
    const total = letras.reduce((a, b) => a + b, 0);
    let soma = 0;
    textos.forEach((texto, i) => {
      const de = inicio + Math.round((fim - inicio) * soma / total);
      soma += letras[i];
      blocos.push({ cena, inicio: de, fim: inicio + Math.round((fim - inicio) * soma / total), texto });
    });
  };
  for (const fala of entrada.falas) {
    if (!cenas.some((cena) => cena.id === fala.cena)) throw new Error(`Fala ligada a uma cena que não existe: ${fala.cena}`);
    if (!String(fala.texto ?? "").trim()) throw new Error(`Fala vazia na cena ${fala.cena}`);
  }
  for (const cena of cenas) {
    const falas = entrada.falas.filter((fala) => fala.cena === cena.id);
    if (estimado && falas.length > 0) distribuir(falas.flatMap((fala) => quebrar(fala.texto)), cena.id, cena.inicio, cena.fim);
    if (!estimado) for (const fala of falas) distribuir(quebrar(fala.texto), cena.id, Math.round(fala.inicio * 1000), Math.round(fala.fim * 1000));
  }
  blocos.sort((a, b) => a.inicio - b.inicio);
  blocos.forEach((bloco, i) => {
    if (bloco.fim <= bloco.inicio) throw new Error(`O bloco ${i + 1} termina antes de começar`);
    if (i > 0 && bloco.inicio < blocos[i - 1].fim) throw new Error(`Os blocos ${i} e ${i + 1} se sobrepõem`);
    if (bloco.fim > duracao) throw new Error(`O bloco ${i + 1} passa da duração do vídeo`);
    const cena = cenas.find((outra) => outra.id === bloco.cena);
    if (bloco.inicio < cena.inicio || bloco.fim > cena.fim) throw new Error(`O bloco ${i + 1} sai da cena ${cena.id}`);
  });
  const rapidos = blocos.flatMap((bloco, i) => (contar(bloco.texto) / ((bloco.fim - bloco.inicio) / 1000) > 20 ? [i + 1] : []));
  return { srt: `${blocos.map((bloco, i) => `${i + 1}\n${tempo(bloco.inicio)} --> ${tempo(bloco.fim)}\n${bloco.texto}`).join("\n\n")}\n`,
    tempos: estimado ? "estimados: não houve áudio nem transcrição com tempo" : "informados por quem pediu",
    cortes: cenas.slice(1).map((cena) => ({ para: cena.id, em: tempo(cena.inicio) })),
    blocosRapidosDemais: rapidos, limite: "O vídeo não foi exportado e o áudio não foi ouvido." };
}

linhaDeComando(import.meta.url, executar);
