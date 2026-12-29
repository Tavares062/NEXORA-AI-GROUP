---
name: cronograma-de-producao
description: Cronograma de produção. Use para organizar as etapas de uma entrega.
---

# Cronograma de produção

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "objetivo": "Campanha de lançamento",
  "inicio": "2027-01-04",
  "prazo": "2027-01-20",
  "feriados": [
    "2027-01-06"
  ],
  "etapas": [
    {
      "id": "pesquisa",
      "nome": "Pesquisa",
      "horas": 8,
      "responsavel": "Pesquisador de mercado"
    },
    {
      "id": "texto",
      "nome": "Texto",
      "horas": 12,
      "responsavel": "Copywriter",
      "depende": [
        "pesquisa"
      ]
    }
  ]
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

A revisão e a decisão do fundador entram sozinhas no fim. Só dias úteis contam.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
