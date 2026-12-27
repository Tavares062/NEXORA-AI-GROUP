# NEXORA Creative Agency

Segundo escritório da NEXORA: um diretor e 11 especialistas, em uma empresa própria do Paperclip.

- `package/`: o pacote instalável, no formato `agentcompanies/v1`.
- `office.json`: o manifesto original, com a lista de agentes e as políticas.
- `preview.mjs`: valida o manifesto e mostra o plano, sem criar nada.
- `activate-limits.mjs`: ativa os orçamentos depois da importação e confere se estão valendo.
- `package.test.mjs`: confere o pacote, os limites e a ativação.

A memória, as ferramentas e a comunicação dos agentes estão descritas em [formacao](../formacao/README.md).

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

## Ativar os limites

**Faça isto antes de ativar qualquer agente.** A importação copia o valor do orçamento, mas não cria o bloqueio. Sem este passo, o agente passa do limite e continua rodando.

```sh
node NEXORA/creative-agency/activate-limits.mjs --company-id <id da empresa>
```

O mesmo comando atende o escritório principal com `--office main-office`.

O comando usa `http://127.0.0.1:3100`. Para outro endereço, defina `PAPERCLIP_API_URL`. Em uma instalação com login, defina também `PAPERCLIP_API_KEY` com uma chave do proprietário.

| Limite | Valor inicial |
| --- | --- |
| Empresa | US$ 50 por mês |
| Diretor | US$ 10 por mês |
| Cada especialista | US$ 5 por mês |
| Execuções simultâneas | 1 por agente |
| Turnos por execução | 40 |
| Duração de uma execução | 30 minutos |

Ao atingir o orçamento, o agente é pausado. O Paperclip também pausa o agente e a empresa quando uma execução informa uso sem preço conhecido. Para mudar os valores, altere `office.json` e `package/.paperclip.yaml` juntos: o teste acusa diferenças.

O uso incluído em uma assinatura de IA custa 0 no Paperclip e não conta no orçamento. Nesse caso, só os limites de simultaneidade, turnos e duração reduzem o consumo.

## O que o pacote ainda não faz

- As regras de aprovação para publicar, contatar clientes e gastar estão nas instruções dos agentes. O bloqueio técnico é a tarefa NEX-015.
- O escritório não troca tarefas com a direção central. A ponte é a tarefa NEX-012.
