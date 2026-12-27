---
name: pagina-de-demonstracao
description: Página HTML de demonstração. Use para mostrar uma página de demonstração.
---

# Página HTML de demonstração

Escreva a entrada em um arquivo JSON, com estes campos:

```json
{
  "titulo": "Sua agenda em ordem",
  "acao": "Pedir demonstração",
  "cor": "#1f4d3a",
  "secoes": [
    {
      "titulo": "Tudo em uma tela",
      "texto": "Veja os horários do dia sem trocar de página."
    },
    {
      "titulo": "No celular",
      "texto": "Marque clientes de onde estiver."
    }
  ]
}
```

Rode o script, que fica na pasta desta habilidade:

```sh
node scripts/ferramenta.mjs entrada.json
```

Salve o campo `html` em um arquivo e abra em 360 px. O formulário mostra erro e sucesso, mas não envia nada.

## Ler o resultado

- `"estado": "ok"`: use o resultado na entrega e mostre as pendências, se houver.
- `"estado": "pendente"`: faltam os dados listados em `faltas`. Peça-os. Não invente valores.
- `"estado": "erro"`: a entrada está incoerente. O `motivo` diz o que corrigir.
