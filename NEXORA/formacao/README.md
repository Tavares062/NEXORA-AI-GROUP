# Formação dos 18 agentes

Seis agentes do escritório principal (`../main-office`) e doze da agência (`../creative-agency`). Os dois escritórios são empresas separadas no Paperclip.

| O que cada agente tem | Onde fica no pacote |
| --- | --- |
| Cargo e prompt de sistema | `agents/<id>/AGENTS.md` |
| Formação inicial | `agents/<id>/MEMORY.md` |
| Memória que ele mesmo grava | `memoria/aprendizados.jsonl`, na pasta do agente no servidor |
| Ferramenta exclusiva | `skills/<ferramenta>/scripts/ferramenta.mjs` |
| Pedidos a outros agentes | `skills/comunicacao-entre-agentes/scripts/pedir.mjs` |

Os textos vêm de `catalogo.json`, um rascunho que ainda espera revisão humana.

## Alterar

As ferramentas, a memória e a comunicação são editadas aqui, em `ferramentas/` e `habilidades/`. Depois, copie para os pacotes:

```sh
node NEXORA/formacao/montar.mjs
node --test NEXORA/formacao/formacao.test.mjs
```

O teste acusa qualquer diferença entre esta pasta e os pacotes. Os `AGENTS.md` são editados direto no pacote.

## Testar em um servidor

`e2e/testar-servidor.mjs` importa os dois escritórios e testa os 18 agentes em tarefas reais do Paperclip. No lugar do Claude Code ele usa `e2e/substituto/claude`, que lê instruções, memória e habilidades de verdade, mas segue um roteiro fixo e não usa IA. O teste prova a instalação e as ferramentas. Ele não mede a qualidade das respostas de um agente com IA.

Use só um servidor descartável, porque o teste cria empresas e tarefas. Ligue o servidor com `e2e/substituto` no começo do `PATH` e rode o teste com o mesmo usuário do sistema:

```sh
node NEXORA/formacao/e2e/testar-servidor.mjs instalar
# reinicie o servidor sem apagar os dados
node NEXORA/formacao/e2e/testar-servidor.mjs reabrir
```

As evidências vão para `evidencias.json`, ou para o caminho definido em `NEXORA_EVIDENCIAS`.

## Limites conhecidos

- Os agentes só trocam pedidos dentro do próprio escritório. A ponte entre os dois é a tarefa NEX-012.
- Citar um agente com @ não o aciona. Ele só começa quando recebe uma tarefa.
- O Paperclip aceita dois níveis de tarefas criadas por agentes. O pedido feito de dentro de uma subtarefa aparece ao lado dela.
- O Paperclip junta tarefas abertas com o mesmo título e a mesma tarefa-mãe, mesmo com responsáveis diferentes. O script de pedidos evita isso, mas uma tarefa criada à mão precisa de um título próprio.
