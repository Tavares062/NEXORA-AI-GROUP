import { exigir, linhaDeComando } from "./base.mjs";

const TIPOS = {
  principal: "o caminho principal da função",
  alternativa: "uma alternativa ou entrada inválida",
  isolamento: "dados de um agente não aparecem para outro",
  persistencia: "os dados continuam iguais depois de fechar e reabrir",
};
const GRAVIDADES = ["critica", "alta", "media", "baixa"];

export function executar(entrada) {
  exigir(entrada, { funcao: "função a testar", ambiente: "ambiente isolado e autorizado", casos: "casos, com tipo, passos, esperado e gravidade" });
  const faltas = {};
  const matriz = entrada.casos.map((caso, i) => {
    const id = `T${i + 1}`;
    if (!Object.hasOwn(TIPOS, caso.tipo)) faltas[`${id}t`] = `tipo de ${id}: ${Object.keys(TIPOS).join(", ")}`;
    if (!caso.passos?.length) faltas[`${id}p`] = `passos de ${id}`;
    if (!caso.esperado) faltas[`${id}e`] = `resultado esperado de ${id}`;
    if (!GRAVIDADES.includes(caso.gravidade)) faltas[`${id}g`] = `gravidade de ${id}: ${GRAVIDADES.join(", ")}`;
    // Sem resultado e evidência, o teste não aconteceu.
    const executado = Boolean(caso.obtido && caso.evidencia);
    const estado = !executado ? "não executado" : caso.obtido === caso.esperado ? "passou" : "falhou";
    return { id, tipo: caso.tipo, passos: caso.passos, esperado: caso.esperado, obtido: caso.obtido ?? null,
      evidencia: caso.evidencia ?? null, gravidade: caso.gravidade, estado,
      reteste: estado === "falhou" ? "repetir os mesmos passos depois da correção" : null };
  });
  exigir({}, faltas);
  const semCaso = Object.keys(TIPOS).filter((tipo) => !matriz.some((caso) => caso.tipo === tipo));
  const total = (estado) => matriz.filter((caso) => caso.estado === estado).length;
  return { funcao: entrada.funcao, ambiente: entrada.ambiente, matriz,
    cobertura: { completa: semCaso.length === 0, falta: semCaso.map((tipo) => `${tipo}: ${TIPOS[tipo]}`) },
    resumo: { passou: total("passou"), falhou: total("falhou"), naoExecutado: total("não executado") },
    parecer: semCaso.length === 0 && total("passou") === matriz.length ? "pronto para a decisão do proprietário" : "ainda não pode ser aprovado" };
}

linhaDeComando(import.meta.url, executar);
