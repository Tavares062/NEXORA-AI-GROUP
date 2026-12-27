---
name: funil-de-conversao
description: Funil de conversão. Use para achar onde se perdem clientes.
---

# Funil de conversão

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "periodo": "janeiro de 2027",
  "visitas": 1000,
  "contatos": 50,
  "vendas": 5,
  "metas": {
    "visita para contato": 4,
    "contato para venda": 20
  }
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

O gargalo só é apontado com meta ou histórico aprovado.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
