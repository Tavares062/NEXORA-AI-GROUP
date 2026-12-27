// Parte comum das ferramentas: leitura da entrada, pendências e saída em JSON.
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** Falta uma informação que a ferramenta não pode inventar. */
export class Pendente extends Error {
  constructor(faltas) {
    super(`Falta informar: ${faltas.join("; ")}`);
    this.faltas = faltas;
  }
}

const vazio = (valor) => valor === undefined || valor === null || (typeof valor === "string" && valor.trim() === "")
  || (Array.isArray(valor) && valor.length === 0);

export function exigir(entrada, campos) {
  const faltas = Object.entries(campos).filter(([campo]) => vazio(entrada?.[campo])).map(([, descricao]) => descricao);
  if (faltas.length > 0) throw new Pendente(faltas);
}

export function numero(valor, nome, { min = -Infinity, max = Infinity, acimaDe = -Infinity, inteiro = false } = {}) {
  if (typeof valor !== "number" || !Number.isFinite(valor)) throw new Error(`${nome} precisa ser um número`);
  if (inteiro && !Number.isInteger(valor)) throw new Error(`${nome} precisa ser um número inteiro`);
  if (valor < min || valor > max) throw new Error(`${nome} precisa ficar entre ${min} e ${max}`);
  if (valor <= acimaDe) throw new Error(`${nome} precisa ser maior que ${acimaDe}`);
  return valor;
}

// Desloca a vírgula no texto do número, porque 1.005 * 100 já perde precisão.
const deslocar = (valor, casas) => {
  const [base, expoente = "0"] = String(valor).split("e");
  return Number(`${base}e${Number(expoente) + casas}`);
};
export const arredondar = (valor, casas = 2) => deslocar(Math.round(deslocar(valor, casas)), -casas);
// Conta caracteres como a pessoa os vê: um emoji ou letra acentuada vale 1.
export const contar = (texto) => [...new Intl.Segmenter("pt-BR").segment(texto)].length;

export function dia(texto, nome) {
  const data = new Date(`${texto}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto) || Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== texto) {
    throw new Error(`${nome} precisa ser uma data válida, como 2027-01-31`);
  }
  return data;
}
export const somarDias = (data, dias) => new Date(data.getTime() + dias * 86_400_000);
export const iso = (data) => data.toISOString().slice(0, 10);

export function avaliar(executar, entrada) {
  try {
    if (typeof entrada !== "object" || entrada === null || Array.isArray(entrada)) throw new Error("A entrada precisa ser um objeto JSON");
    return { estado: "ok", ...executar(entrada) };
  } catch (erro) {
    if (erro instanceof Pendente) return { estado: "pendente", faltas: erro.faltas };
    return { estado: "erro", motivo: erro.message };
  }
}

/** Uso: node ferramenta.mjs entrada.json, ou a entrada pela entrada padrão. */
export function linhaDeComando(url, executar) {
  if (!process.argv[1] || realpathSync(process.argv[1]) !== realpathSync(fileURLToPath(url))) return;
  let saida;
  try {
    saida = avaliar(executar, JSON.parse(readFileSync(process.argv[2] ?? 0, "utf8")));
  } catch (erro) {
    saida = { estado: "erro", motivo: `Entrada ilegível: ${erro.message}` };
  }
  console.log(JSON.stringify(saida, null, 2));
  process.exitCode = saida.estado === "ok" ? 0 : 2;
}
