---
name: validador-de-tabela
description: Validador de tabela. Use para conferir uma tabela antes de importar.
---

# Validador de tabela

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "csv": "id,nome\n1,Ana\n1,Bia\n,Caio\n",
  "cabecalho": [
    "id",
    "nome"
  ],
  "identificador": "id",
  "permissoes": {
    "leitura": [
      "Especialista TI"
    ],
    "alteracao": [
      "proprietário"
    ]
  },
  "copiaDeSeguranca": "cópia de 2027-01-04, restaurada por importação"
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Use só amostra fictícia. Os números de linha contam o cabeçalho como linha 1.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
