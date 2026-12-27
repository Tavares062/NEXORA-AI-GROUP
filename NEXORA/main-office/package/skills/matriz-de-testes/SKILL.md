---
name: matriz-de-testes
description: Matriz de testes. Use para planejar ou registrar testes.
---

# Matriz de testes

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "funcao": "Memória individual",
  "ambiente": "servidor descartável",
  "casos": [
    {
      "tipo": "principal",
      "passos": [
        "guardar uma frase",
        "listar"
      ],
      "esperado": "a frase aparece",
      "obtido": "a frase aparece",
      "evidencia": "execução 1",
      "gravidade": "alta"
    },
    {
      "tipo": "isolamento",
      "passos": [
        "listar em outro agente"
      ],
      "esperado": "a frase não aparece",
      "gravidade": "critica"
    }
  ]
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Tipos: principal, alternativa, isolamento e persistencia. Gravidade: critica, alta, media ou baixa. Sem `obtido` e `evidencia`, o teste fica como não executado.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
