# Parecer de Conformidade — Tarefa 9 (r2)

**Veredito:** APROVADO

- Diff inspecionado: `git diff 6a5eb29 --name-status`, `--stat` e diff completo; árvore **staged, não commitada**.
- Base: `6a5eb29` (HEAD). Decisões r1 conferidas em `tarefa-09-decisoes-r1.md`.

## Verificação dos apontamentos r1

| Item | Situação | Evidência |
| --- | --- | --- |
| **r1-1 / CA1, CA9** — `reterParametrosDoLink()` atualiza `parametrosDoLink` sempre que novos tokens chegam na URL; teste cobre tokens antigos retidos vs novos. | Atendido | `auth.service.ts:181-190` (atribui quando há tokens na URL, sem guarda por valor pré-existente). Teste `auth.service.spec.ts:402-436` ("CA1/CA9: novos tokens na URL do callback têm precedência...") prova 2ª chamada com tokens novos. |
| **r1-2 / ID21, CA6** — `reprocessarLink()` normaliza rejeição de Promise de `setSession` em `FalhaAoConcluirAcessoError`, preservando retry. | Atendido | `auth.service.ts:154-163` (`try/catch`; retryable rejeitado → `FalhaAoConcluirAcessoError`; não-retryable limpa e lança `LinkInvalidoError`). Teste `auth.service.spec.ts:438-464`. |
| **S1** — limpa `parametrosDoLink` em conclusão/rejeição definitiva, mas NÃO em `FalhaAoConcluirAcessoError`. | Atendido | Limpezas: `auth.service.ts:131,135,145,161,170,175,178`. Preservação em retryable: `142-144,158-160,167-169`. Testes `486-507`, `509-531`. |
| **S2** — renomear caso ~351 para gatilho real. | Atendido | `auth.service.spec.ts:351`: "CA6: erro retentável em setSession durante reprocessamento do link vira FalhaAoConcluirAcessoError". |

**Regressão:** nenhuma identificada em CA1/CA6/CA9 (mensagens, mapeamento de erros, retry do callback preservado).

## Apontamentos
- Nenhum.
