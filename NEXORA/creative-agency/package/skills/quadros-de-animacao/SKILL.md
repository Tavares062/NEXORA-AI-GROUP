---
name: quadros-de-animacao
description: Quadros de animação. Use para planejar uma animação quadro a quadro.
---

# Quadros de animação

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "fps": 30,
  "movimentos": [
    {
      "elemento": "logo",
      "segundos": 2,
      "de": "fora da tela",
      "para": "centro",
      "transicao": "desaceleração"
    }
  ]
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Sem `inicio`, cada movimento começa quando o anterior termina.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
