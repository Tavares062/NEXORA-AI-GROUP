import { dia, exigir, iso, linhaDeComando, numero, somarDias } from "./base.mjs";

export function executar(entrada) {
  exigir(entrada, { objetivo: "objetivo da entrega", inicio: "data de início", prazo: "prazo final", etapas: "etapas, com id, nome, horas e responsavel" });
  const horasPorDia = numero(entrada.horasPorDia ?? 8, "Horas por dia", { acimaDe: 0, max: 24 });
  const feriados = new Set((entrada.feriados ?? []).map((data) => iso(dia(data, "Feriado"))));
  const prazo = dia(entrada.prazo, "Prazo");
  const util = (data) => {
    let d = data;
    while ([0, 6].includes(d.getUTCDay()) || feriados.has(iso(d))) d = somarDias(d, 1);
    return d;
  };
  const inicio = util(dia(entrada.inicio, "Início"));
  if (prazo < inicio) throw new Error("O prazo termina antes do primeiro dia útil");

  // A revisão e a decisão do fundador fecham todo cronograma.
  const etapas = [...entrada.etapas];
  const reservar = (id, nome, responsavel, horas) => {
    if (etapas.some((etapa) => etapa.id === id)) throw new Error(`${id} é um id reservado`);
    etapas.push({ id, nome, responsavel, horas, depende: etapas.map((etapa) => etapa.id) });
  };
  reservar("revisao", "Revisão", "Diretor", entrada.horasDeRevisao ?? horasPorDia);
  reservar("decisao", "Decisão do fundador", "Fundador", entrada.horasDeDecisao ?? horasPorDia);

  const porId = new Map(etapas.map((etapa) => [etapa.id, etapa]));
  if (porId.size !== etapas.length || porId.has(undefined)) throw new Error("Cada etapa precisa de um id único");
  const prontas = new Map();
  const abertas = new Set();
  const pendencias = entrada.feriados ? [] : ["feriados do período: a conta usou só sábados e domingos"];
  const calcular = (id, pedida) => {
    if (prontas.has(id)) return prontas.get(id);
    const etapa = porId.get(id);
    if (!etapa) throw new Error(`${pedida} depende de uma etapa que não existe: ${id}`);
    if (abertas.has(id)) throw new Error(`Dependência circular em ${id}`);
    abertas.add(id);
    const horas = numero(etapa.horas, `Horas de ${etapa.nome ?? id}`, { acimaDe: 0 });
    const anteriores = (etapa.depende ?? []).map((outra) => calcular(outra, id));
    const comeco = anteriores.reduce((maior, outra) => {
      const seguinte = util(somarDias(outra.fimData, 1));
      return seguinte > maior ? seguinte : maior;
    }, inicio);
    const dias = Math.ceil(horas / horasPorDia);
    let fim = comeco;
    for (let i = 1; i < dias; i += 1) fim = util(somarDias(fim, 1));
    if (!etapa.responsavel) pendencias.push(`responsável por ${etapa.nome ?? id}`);
    const pronta = { id, etapa: etapa.nome ?? id, depende: etapa.depende ?? [], inicio: iso(comeco), fim: iso(fim), fimData: fim,
      diasUteis: dias, horas, responsavel: etapa.responsavel ?? null, estado: etapa.responsavel ? "planejada" : "pendente" };
    abertas.delete(id);
    prontas.set(id, pronta);
    return pronta;
  };
  for (const etapa of etapas) calcular(etapa.id, etapa.id);
  const cronograma = [...prontas.values()].map(({ fimData, ...linha }) => linha)
    .sort((a, b) => a.inicio.localeCompare(b.inicio) || a.fim.localeCompare(b.fim));
  const termino = prontas.get("decisao").fimData;
  return { objetivo: entrada.objetivo, cronograma, horasTotais: cronograma.reduce((soma, linha) => soma + linha.horas, 0),
    termino: iso(termino), prazo: iso(prazo), cabeNoPrazo: termino <= prazo, pendencias, limite: "A decisão final é do fundador." };
}

linhaDeComando(import.meta.url, executar);
