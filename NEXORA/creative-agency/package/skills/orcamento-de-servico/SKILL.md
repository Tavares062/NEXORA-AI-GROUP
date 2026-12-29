---
name: orcamento-de-servico
description: Orçamento de serviço. Use para preparar uma proposta.
---

# Orçamento de serviço

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "horas": 10,
  "tarifa": 30,
  "custos": [
    {
      "item": "Banco de imagens",
      "valor": 50
    }
  ],
  "desconto": 10,
  "descontoAprovadoPor": "proprietário",
  "imposto": "não incluído",
  "escopo": [
    "uma página de demonstração"
  ],
  "exclusoes": [
    "hospedagem",
    "domínio"
  ]
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Valores em euros. O resultado é sempre um rascunho.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
