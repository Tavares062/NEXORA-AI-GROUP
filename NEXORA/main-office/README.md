# NEXORA AI GROUP

Escritório principal da NEXORA: seis especialistas, em uma empresa própria do Paperclip. Não há um agente diretor: os seis respondem ao proprietário.

- `package/`: o pacote instalável, no formato `agentcompanies/v1`.
- `office.json`: a lista de agentes e as políticas.

## Instalar

```sh
pnpm paperclipai company import ./NEXORA/main-office/package --target new --dry-run
```

Importe pela página **Import** das configurações da empresa, com os agentes pausados. **Antes de ativar qualquer agente**, ligue os limites:

```sh
node NEXORA/creative-agency/activate-limits.mjs --office main-office --company-id <id da empresa>
```

Os valores iniciais são US$ 5 por mês para cada agente e US$ 30 para a empresa. O funcionamento dos limites está no README da [Creative Agency](../creative-agency/README.md). A formação e os testes estão em [formacao](../formacao/README.md).
