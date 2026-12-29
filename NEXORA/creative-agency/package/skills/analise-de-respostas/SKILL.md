---
name: analise-de-respostas
description: Análise de respostas. Use para resumir respostas abertas.
---

# Análise de respostas

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "pergunta": "O que mais pesou na sua escolha?",
  "respostas": [
    "O preço foi bom",
    "Atendimento rápido",
    "Preço e atendimento"
  ],
  "temas": {
    "preço": [
      "preço",
      "caro",
      "barato"
    ],
    "atendimento": [
      "atendimento",
      "suporte"
    ]
  }
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Uma resposta anônima por linha. Linhas com e-mail ou telefone são recusadas.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
