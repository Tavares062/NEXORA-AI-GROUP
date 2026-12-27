---
name: legendas-com-tempo
description: Legendas com tempo. Use para montar legendas e cortes.
---

# Legendas com tempo

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "duracao": 10,
  "cenas": [
    {
      "id": "abertura",
      "inicio": 0,
      "fim": 4
    },
    {
      "id": "oferta",
      "inicio": 4,
      "fim": 10
    }
  ],
  "falas": [
    {
      "cena": "abertura",
      "texto": "Sua agenda cabe em uma tela."
    },
    {
      "cena": "oferta",
      "texto": "Peça uma demonstração e veja como funciona."
    }
  ]
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Com a transcrição, informe `inicio` e `fim` em cada fala. Sem ela, os tempos saem como estimados.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
