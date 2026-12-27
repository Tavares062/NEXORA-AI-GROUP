---
name: ponto-de-equilibrio
description: Ponto de equilíbrio. Use para achar as vendas mensais que cobrem os custos.
---

# Ponto de equilíbrio

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "preco": 50,
  "custoVariavel": 30,
  "custoFixo": 1000
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Valores em euros. As unidades são arredondadas para cima.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
