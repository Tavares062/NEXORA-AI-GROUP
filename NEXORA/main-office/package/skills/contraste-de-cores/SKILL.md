---
name: contraste-de-cores
description: Contraste de cores. Use para avaliar texto sobre fundo.
---

# Contraste de cores

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "pares": [
    {
      "funcao": "título",
      "texto": "#000000",
      "fundo": "#ffffff",
      "tamanho": "grande"
    },
    {
      "funcao": "legenda",
      "texto": "#999999",
      "fundo": "#ffffff",
      "tamanho": "normal"
    }
  ]
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

O mínimo é 4,5:1 para texto normal e 3:1 para texto grande. A sugestão escurece ou clareia o texto só o necessário.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
