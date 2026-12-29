---
name: calendario-de-conteudo
description: Calendário de conteúdo. Use para planejar posts.
---

# Calendário de conteúdo

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "canal": "Instagram",
  "quantidade": 4,
  "intervalo": 2,
  "inicio": "2027-01-04",
  "metrica": "salvamentos",
  "chamada": "Peça uma demonstração",
  "temas": [
    {
      "nome": "organização",
      "legendas": [
        "Uma agenda, um lugar.",
        "Comece a semana com o dia à vista."
      ]
    },
    {
      "nome": "bastidores",
      "legendas": [
        "Como desenhamos a tela.",
        "O que ouvimos dos clientes."
      ]
    }
  ]
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Os temas se revezam. Post sem legenda aparece nas pendências.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
