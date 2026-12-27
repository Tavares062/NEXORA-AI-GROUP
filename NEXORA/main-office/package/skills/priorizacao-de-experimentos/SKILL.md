---
name: priorizacao-de-experimentos
description: Priorização de experimentos. Use para ordenar ideias por retorno do esforço.
---

# Priorização de experimentos

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "ideias": [
    {
      "nome": "Modelo de proposta",
      "impacto": 8,
      "confianca": 50,
      "horas": 4
    },
    {
      "nome": "Guia de estilo",
      "impacto": 6,
      "confianca": 80,
      "horas": 3
    }
  ],
  "experiencia": {
    "metrica": "propostas enviadas por semana",
    "criterioDeParada": "duas semanas sem melhora"
  }
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Pontos = impacto x confiança / 100 / horas. Uma ideia sem nota fica fora da ordem.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
