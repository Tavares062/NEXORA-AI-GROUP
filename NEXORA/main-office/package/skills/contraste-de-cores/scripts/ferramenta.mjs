import { arredondar, exigir, linhaDeComando } from "./base.mjs";

function rgb(cor, nome) {
  const curto = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(cor);
  const hex = curto ? `#${curto.slice(1).map((c) => c + c).join("")}` : cor;
  if (typeof hex !== "string" || !/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`${nome}: use uma cor como #1a2b3c`);
  return [1, 3, 5].map((inicio) => parseInt(hex.slice(inicio, inicio + 2), 16));
}
const luz = (cor) => cor.map((canal) => {
  const c = canal / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}).reduce((soma, c, i) => soma + c * [0.2126, 0.7152, 0.0722][i], 0);
function razao(a, b) {
  const [claro, escuro] = [luz(a), luz(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}
const hex = (cor) => `#${cor.map((canal) => canal.toString(16).padStart(2, "0")).join("")}`;
// Arredonda para baixo: 4,499 não pode aparecer como 4,5.
const exibir = (valor) => Math.floor(valor * 100 + 1e-9) / 100;

function sugerir(texto, fundo, minimo) {
  const alvo = razao([0, 0, 0], fundo) >= razao([255, 255, 255], fundo) ? 0 : 255;
  for (let passo = 0; passo <= 100; passo += 1) {
    const cor = texto.map((canal) => Math.round(canal + (alvo - canal) * passo / 100));
    if (razao(cor, fundo) >= minimo) return cor;
  }
  return [alvo, alvo, alvo];
}

export function executar(entrada) {
  exigir(entrada, { pares: "pares de cores, com texto, fundo e tamanho" });
  const faltas = {};
  entrada.pares.forEach((par, i) => {
    if (!par.texto) faltas[`cor hexadecimal do texto no par ${i + 1}`] = `cor hexadecimal do texto no par ${i + 1}`;
    if (!par.fundo) faltas[`cor hexadecimal do fundo no par ${i + 1}`] = `cor hexadecimal do fundo no par ${i + 1}`;
    if (!["normal", "grande"].includes(par.tamanho)) faltas[`tamanho do par ${i + 1}`] = `tamanho do texto no par ${i + 1}: normal ou grande`;
  });
  exigir({}, faltas);
  const tabela = entrada.pares.map((par, i) => {
    const texto = rgb(par.texto, `Texto do par ${i + 1}`);
    const fundo = rgb(par.fundo, `Fundo do par ${i + 1}`);
    const minimo = par.tamanho === "grande" ? 3 : 4.5;
    const antes = razao(texto, fundo);
    const aprovado = antes >= minimo;
    const novo = aprovado ? texto : sugerir(texto, fundo, minimo);
    return {
      funcao: par.funcao ?? null,
      minimo,
      antes: { texto: hex(texto), fundo: hex(fundo), razao: exibir(antes), aprovado },
      depois: { texto: hex(novo), fundo: hex(fundo), razao: exibir(razao(novo, fundo)), aprovado: razao(novo, fundo) >= minimo },
      decisao: aprovado ? "manter" : "trocar a cor do texto",
    };
  });
  return { tabela, reprovados: tabela.filter((linha) => !linha.antes.aprovado).length,
    conferencia: { pretoSobreBranco: arredondar(razao([0, 0, 0], [255, 255, 255])) },
    limite: "O contraste sozinho não prova acessibilidade completa." };
}

linhaDeComando(import.meta.url, executar);
