import { arredondar, contar, exigir, linhaDeComando, numero } from "./base.mjs";

const PROMESSAS = /\b(garantid[oa]s?|garantimos|100%|melhor d[oa]|n[ºo°]\s?1|número 1|líder|milagros[oa]|sem risco|resultado imediato|comprovad[oa]s?)(?!\p{L})/giu;

export function executar(entrada) {
  exigir(entrada, { versoes: "duas versões, com titulo, beneficio e chamada", limite: "limite de caracteres do canal", publico: "público" });
  const limite = numero(entrada.limite, "Limite", { acimaDe: 0, inteiro: true });
  if (entrada.versoes.length !== 2) throw new Error("Entregue exatamente duas versões");
  const provas = (entrada.provas ?? []).map((prova) => prova.toLowerCase());
  const versoes = entrada.versoes.map((versao, i) => {
    exigir(versao, { titulo: `título da versão ${i + 1}`, beneficio: `benefício da versão ${i + 1}`, chamada: `chamada da versão ${i + 1}` });
    if (Array.isArray(versao.chamada)) throw new Error(`A versão ${i + 1} tem mais de uma chamada`);
    const texto = [versao.titulo, versao.beneficio, versao.chamada].join("\n");
    const frases = texto.split(/[.!?\n]+/).map((frase) => frase.trim().split(/\s+/).filter(Boolean).length).filter(Boolean);
    const promessas = [...new Set((texto.match(PROMESSAS) ?? []).map((termo) => termo.toLowerCase()))].filter((termo) => !provas.some((prova) => prova.includes(termo)));
    const caracteres = contar(texto);
    const problemas = [
      ...(caracteres > limite ? [`passa do limite em ${caracteres - limite}`] : []),
      ...(promessas.length > 0 ? [`retirar ou provar: ${promessas.join(", ")}`] : []),
      ...(Math.max(...frases) > 20 ? ["há frase com mais de 20 palavras"] : []),
    ];
    return { versao: i + 1, ...versao, caracteres, limite, ritmo: { frases: frases.length, mediaDePalavras: arredondar(frases.reduce((a, b) => a + b, 0) / frases.length, 1), maiorFrase: Math.max(...frases) },
      problemas, pronta: problemas.length === 0 };
  });
  const iguais = ["titulo", "beneficio", "chamada"].filter((campo) => versoes[0][campo].trim() === versoes[1][campo].trim());
  if (iguais.length === 3) throw new Error("As duas versões são iguais");
  return { versoes, mudaEntreAsVersoes: ["titulo", "beneficio", "chamada"].filter((campo) => !iguais.includes(campo)),
    contagem: "Com espaços e uma quebra de linha entre as partes." };
}

linhaDeComando(import.meta.url, executar);
