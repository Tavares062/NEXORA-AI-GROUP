# NEXORA — Fila de trabalho

## Estados
PROPOSTA → AUTORIZADA → EM EXECUÇÃO → EM REVISÃO → ACEITA / REJEITADA.
BLOQUEADA quando falta permissão, acesso, teste ou decisão.

Antes de executar, preencher: ID, objetivo, autorização e referência, responsável único, branch, SHA-base, arquivos permitidos, testes de aceitação e limite de custo. A cada passagem, incluir evidências e atualizar o histórico. Não assumir aprovação por silêncio.

## NEX-001 — Estrutura inicial de colaboração
- Estado: AUTORIZADA para criação documental em branch separada.
- Escopo: somente REGRAS.md, TAREFAS.md, APROVADOS.md e HISTORICO.md nesta pasta.
- Responsável: coordenador.
- Branch: nexora/colaboracao-ia.
- Base: f95d4415a1a801522004cf0b4fd76f05fb1d1ea0.
- Aceitação: os quatro arquivos adicionados; nenhum arquivo anterior modificado; branch principal intacta.
- Não inclui merge, alteração de visibilidade, execução de agentes, configuração de integrações ou publicação.

## NEX-002 — Diagnóstico da base existente
- Estado: PROPOSTA; leitura não destrutiva disponível.
- Conferir identidade do projeto, dependências, requisitos de execução e recursos reaproveitáveis no código Paperclip.
- Produzir plano de instalação e verificação antes de alterar o código.

## NEX-003 — Ambiente de execução e integração
- Estado: PROPOSTA.
- Validar instalação, autenticação do proprietário, Claude Code e Codex, sem custos novos não aprovados.
- Testar uma tarefa não destrutiva e registrar o resultado.

## NEX-004 — Segurança e aprovações
- Estado: PROPOSTA.
- Propor proteção de branch, permissões dos agentes, tarefa única, aprovação explícita e orçamento/limites.
- Validar que ações fora de escopo são bloqueadas.

## NEX-005 — Coordenação automática e identidade NEXORA
- Estado: PROPOSTA.
- Reaproveitar a base existente; propor personalização e orquestração.
- Testar ponta a ponta: comando autorizado, agente executor, revisão, aprovação e entrega. Publicação, se desejada, exige decisão separada.
