# Decisões — Tarefa 3, rodada 1

| # | Apontamento (resumo) | Parecer | Decisão | Justificativa |
| --- | --- | --- | --- | --- |
| 1 | Asserção acoplada ao gerador interno de token: `expect(crypto.randomUUID).toHaveBeenCalledTimes(1)` em `auth.service.spec.ts:88` e `:193` | código | aceito | Remover as asserções para não acoplar o teste ao gerador interno do shim; não promover as sugestões para manter o escopo enxuto. |
