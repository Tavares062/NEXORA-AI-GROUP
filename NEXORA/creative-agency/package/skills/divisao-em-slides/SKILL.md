---
name: divisao-em-slides
description: Divisão em slides. Use para dividir um texto em telas.
---

# Divisão em slides

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "texto": "Organize a sua agenda. Veja os horários em uma tela. Marque pelo celular.",
  "publico": "donos de pequenos negócios",
  "telas": 4,
  "limite": 60,
  "acao": "Peça uma demonstração"
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Cada frase vira uma tela. A primeira é a capa e a última é a ação.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
