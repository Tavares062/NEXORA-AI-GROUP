---
name: memoria-individual
description: Consultar e guardar o que você aprendeu e precisa valer em outras tarefas.
---

# Memória individual

A sua memória fica em `$AGENT_HOME` e só você a recebe. Ela continua igual depois que a execução termina.

- `$AGENT_HOME/MEMORY.md`: a sua formação. Leia no começo de cada tarefa. Só o proprietário a altera.
- `$AGENT_HOME/memoria/aprendizados.jsonl`: o que você aprendeu. Use o script para ler e gravar.

O script fica na pasta desta habilidade:

```sh
node scripts/memoria.mjs buscar "marca"
node scripts/memoria.mjs lembrar "A marca usa a cor #1f4d3a, aprovada pelo proprietário."
node scripts/memoria.mjs listar
node scripts/memoria.mjs esquecer <id>
```

## O que guardar

Guarde decisões do proprietário, preferências aprovadas e correções que valem para outras tarefas. Escreva uma frase completa, que faça sentido sozinha. O script registra a tarefa de origem.

Não guarde senhas, chaves, contatos ou dados de clientes, nem o que só vale para a tarefa atual. O script recusa o que parece credencial, e-mail ou telefone.

Uma lembrança pode estar velha. Se ela contradisser o pedido atual, vale o pedido.
