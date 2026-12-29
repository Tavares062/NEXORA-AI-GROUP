---
name: esquema-de-dados
description: Esquema de dados JSON. Use para definir ou rever uma estrutura de dados.
---

# Esquema de dados JSON

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "nome": "Pedido",
  "campos": [
    {
      "nome": "codigo",
      "tipo": "texto",
      "obrigatorio": true,
      "aceitaNulo": false
    },
    {
      "nome": "quantidade",
      "tipo": "inteiro",
      "obrigatorio": true,
      "aceitaNulo": false
    },
    {
      "nome": "observacao",
      "tipo": "texto",
      "obrigatorio": false,
      "aceitaNulo": true
    }
  ],
  "casos": [
    {
      "codigo": "A1",
      "quantidade": 2,
      "observacao": null
    },
    {
      "codigo": "A1"
    }
  ]
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Tipos: texto, inteiro, numero, booleano, data, lista e objeto. Em `casos`, envie objetos fictícios para conferir.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
