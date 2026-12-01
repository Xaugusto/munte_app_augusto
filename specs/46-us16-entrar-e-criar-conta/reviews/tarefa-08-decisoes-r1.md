# Decisões — Tarefa 8, rodada 1

| # | Apontamento (resumo) | Parecer | Decisão | Justificativa |
| --- | --- | --- | --- | --- |
| 1 | `auth.service.spec.ts` não prova a ausência de leitura/escrita em `munte.sessao` nem a ausência de POST/PATCH em `/magicLinks` (`auth.service.spec.ts:385-399`; critério em `plan.md:67`) | conformidade | aceito | Adicionar spies em `Storage.prototype.getItem/setItem` — provando que `munte.sessao` não é lida nem escrita — e usar `HttpTestingController` — provando que não há POST/PATCH em `/magicLinks` — no `auth.service.spec.ts`. |

## Sugestões (não bloqueantes) do revisor de código — não promovidas

1. `auth.service.spec.ts:397-399` — testar ausência de método privado pelo nome acopla à implementação.
2. `auth.service.spec.ts:385-395` — reforçar com `vi.spyOn(Storage.prototype, 'getItem'/'setItem')` (coberto pelo apontamento 1 aceito).
3. `auth.service.spec.ts:382` — `localStorage.clear()` também apaga `munte.filtroBusca`; usar `removeItem('munte.sessao')`.
4. Busca literal: `login.spec.ts:63` e `auth.service.spec.ts:386,398` ainda contêm as strings, como asserções de ausência.
