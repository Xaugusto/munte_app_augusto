# Decisões — Tarefa 9 (r1)

- **Apontamento 1 (conformidade, CA1/CA9) — Aceitar.** Atualizar `parametrosDoLink` sempre que novos tokens chegarem na URL do callback (sem ignorar se já havia valor retido) e cobrir o caso com teste.
- **Apontamento 2 (código, ID21/CA6) — Aceitar.** Envolver `setSession` em `try/catch` no `reprocessarLink()` para normalizar rejeição de Promise em `FalhaAoConcluirAcessoError`, mantendo o comportamento de retry do CA6.
- **Sugestão S1 — Aceitar.** Limpar `parametrosDoLink` após conclusão bem-sucedida ou rejeição definitiva (`LinkInvalidoError` / `EmailNaoPermitidoError`).
- **Sugestão S2 — Aceitar.** Renomear o caso de teste na linha 351 para refletir o gatilho real (erro retentável em `setSession`).
