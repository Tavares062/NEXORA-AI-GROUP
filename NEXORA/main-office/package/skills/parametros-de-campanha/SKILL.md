---
name: parametros-de-campanha
description: Gerador de parâmetros de campanha. Use para preparar os endereços de uma campanha.
---

# Gerador de parâmetros de campanha

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "campanha": "Lançamento de Verão",
  "destino": "https://exemplo.test/oferta",
  "cta": "Peça uma demonstração",
  "metrica": "pedidos de demonstração",
  "canais": [
    {
      "nome": "Instagram",
      "meio": "social"
    },
    {
      "nome": "Boletim",
      "meio": "email"
    }
  ]
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Sem destino aprovado, a tabela sai sem endereço.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
