import { exigir, linhaDeComando } from "./base.mjs";

const EXEMPLOS = { texto: "exemplo", inteiro: 1, numero: 1.5, booleano: true, data: "2027-01-31", lista: [], objeto: {} };
const TIPOS = { texto: "string", inteiro: "integer", numero: "number", booleano: "boolean", data: "string", lista: "array", objeto: "object" };

function motivos(campos, objeto) {
  if (typeof objeto !== "object" || objeto === null || Array.isArray(objeto)) return ["o caso não é um objeto"];
  const erros = [];
  for (const campo of campos) {
    if (!Object.hasOwn(objeto, campo.nome)) {
      if (campo.obrigatorio) erros.push(`${campo.nome}: campo obrigatório ausente`);
      continue;
    }
    const valor = objeto[campo.nome];
    if (valor === null) {
      if (!campo.aceitaNulo) erros.push(`${campo.nome}: não aceita nulo`);
      continue;
    }
    const certo = {
      texto: () => typeof valor === "string",
      inteiro: () => Number.isInteger(valor),
      numero: () => typeof valor === "number",
      booleano: () => typeof valor === "boolean",
      data: () => typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor)
        && new Date(`${valor}T00:00:00Z`).toJSON()?.startsWith(valor) === true,
      lista: () => Array.isArray(valor),
      objeto: () => typeof valor === "object" && !Array.isArray(valor),
    }[campo.tipo]();
    if (!certo) erros.push(`${campo.nome}: esperado ${campo.tipo}`);
  }
  for (const nome of Object.keys(objeto)) if (!campos.some((campo) => campo.nome === nome)) erros.push(`${nome}: campo não previsto`);
  return erros;
}

export function executar(entrada) {
  exigir(entrada, { nome: "nome do objeto", campos: "campos, com nome, tipo, obrigatorio e aceitaNulo" });
  const vistos = new Set();
  const pendentes = [];
  for (const campo of entrada.campos) {
    if (!campo.nome || vistos.has(campo.nome)) throw new Error(`Campo sem nome ou repetido: ${campo.nome ?? ""}`);
    vistos.add(campo.nome);
    if (!Object.hasOwn(TIPOS, campo.tipo)) pendentes.push(`tipo de ${campo.nome} (${Object.keys(TIPOS).join(", ")})`);
    if (typeof campo.obrigatorio !== "boolean") pendentes.push(`se ${campo.nome} é obrigatório`);
    if (typeof campo.aceitaNulo !== "boolean") pendentes.push(`se ${campo.nome} aceita nulo`);
  }
  if (pendentes.length > 0) exigir({}, Object.fromEntries(pendentes.map((texto) => [texto, texto])));

  const { campos } = entrada;
  const esquema = {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    title: entrada.nome,
    type: "object",
    properties: Object.fromEntries(campos.map((campo) => [campo.nome, {
      type: campo.aceitaNulo ? [TIPOS[campo.tipo], "null"] : TIPOS[campo.tipo],
      ...(campo.tipo === "data" ? { format: "date" } : {}),
    }])),
    required: campos.filter((campo) => campo.obrigatorio).map((campo) => campo.nome),
    additionalProperties: false,
  };
  const casoValido = Object.fromEntries(campos.map((campo) => [campo.nome, campo.exemplo ?? EXEMPLOS[campo.tipo]]));
  const problemas = motivos(campos, casoValido);
  if (problemas.length > 0) throw new Error(`O exemplo informado não segue a regra: ${problemas.join("; ")}`);
  const alvo = campos.find((campo) => campo.obrigatorio) ?? campos[0];
  const casoInvalido = { ...casoValido };
  if (alvo.obrigatorio) delete casoInvalido[alvo.nome];
  else casoInvalido[alvo.nome] = alvo.tipo === "texto" || alvo.tipo === "data" ? 0 : "tipo errado";
  return {
    esquema,
    casoValido,
    casoInvalido: { objeto: casoInvalido, motivos: motivos(campos, casoInvalido) },
    casos: (entrada.casos ?? []).map((objeto) => {
      const erros = motivos(campos, objeto);
      return { objeto, valido: erros.length === 0, motivos: erros };
    }),
  };
}

linhaDeComando(import.meta.url, executar);
