---
name: revisao-de-anuncios
description: Revisão de anúncios. Use para conferir as duas versões de um anúncio.
---

# Revisão de anúncios

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "publico": "donos de pequenos negócios",
  "limite": 125,
  "versoes": [
    {
      "titulo": "Sua agenda em ordem",
      "beneficio": "Veja todos os horários em uma tela.",
      "chamada": "Peça uma demonstração"
    },
    {
      "titulo": "Menos papel, mais tempo",
      "beneficio": "Marque clientes pelo celular.",
      "chamada": "Peça uma demonstração"
    }
  ]
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Escreva as duas versões antes. A ferramenta conta os caracteres e acusa promessas sem prova. Provas aprovadas vão em `provas`.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
