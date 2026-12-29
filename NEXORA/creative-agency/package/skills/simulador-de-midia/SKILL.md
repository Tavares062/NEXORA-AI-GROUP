---
name: simulador-de-midia
description: Simulador de mídia. Use para estimar cenários de mídia.
---

# Simulador de mídia

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "orcamento": 100,
  "custoPorClique": 0.5,
  "conversao": 2
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Valores em euros e conversão em %. O cenário conservador piora custo e conversão em 25%, ou no que você informar em `aumentoDoCusto` e `quedaDaConversao`.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
