# NEXORA Creative Agency

Segundo escritório da NEXORA: um diretor e 11 especialistas, em uma empresa própria do Paperclip.

- `package/`: o pacote instalável, no formato `agentcompanies/v1`.
- `office.json`: o manifesto original, com a lista de agentes e as políticas.
- `preview.mjs`: valida o manifesto e mostra o plano, sem criar nada.
- `package.test.mjs`: confere se o pacote corresponde ao manifesto.

## Conferir

```sh
node NEXORA/creative-agency/preview.mjs
node --test NEXORA/creative-agency/package.test.mjs
```

## Instalar

Com o Paperclip ligado, veja antes o que será criado:

```sh
pnpm paperclipai company import ./NEXORA/creative-agency/package --target new --dry-run
```

Depois, importe pela página **Import** das configurações da empresa e mantenha marcada a opção "Start imported agents and routines paused". Os agentes chegam pausados e nada roda até você ativá-los.

Os agentes usam o adaptador `claude_local`. Outro adaptador pode ser escolhido na importação. Nenhuma conta ou credencial vem no pacote.

## O que o pacote ainda não faz

- As regras de aprovação para publicar, contatar clientes e gastar estão nas instruções dos agentes. O bloqueio técnico é a tarefa NEX-015.
- O escritório não troca tarefas com a direção central. A ponte é a tarefa NEX-012.
