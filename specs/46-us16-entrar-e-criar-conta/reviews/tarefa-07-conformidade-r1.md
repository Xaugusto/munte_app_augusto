# Parecer de Conformidade — Tarefa 7 (Issue #46 / US16)

**Veredito:** APROVADO

## Critérios verificados

| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA11 — com sessão ativa, requisição à API do app leva `Authorization: Bearer <token>` | atendido | `apps/web/src/app/core/interceptors/auth.interceptor.ts:10-14`; prova em `apps/web/src/app/core/interceptors/auth.interceptor.spec.ts:34-42` (`Bearer ${TOKEN_DA_SESSAO}`) |
| CA11 — sem sessão, requisição à API do app não leva `Authorization` | atendido | `auth.interceptor.ts:10`; prova em `auth.interceptor.spec.ts:44-54` (token nulo → header nulo) |
| CA11 — chamada ao ViaCEP não leva `Authorization`, mesmo com sessão ativa | atendido | `auth.interceptor.ts:10-12` (URL não começa com `API_URL`); prova em `auth.interceptor.spec.ts:56-64` |
| CA11 — token vem da sessão do Supabase (`accessToken` do `AuthService`) | atendido | `auth.service.ts:65` (`accessToken` = readonly signal) e `:172` (publica `sessao?.access_token ?? null`); interceptor lê via `inject(AuthService).accessToken()` em `auth.interceptor.ts:7` |

CA11 é o critério da tarefa; nenhum outro critério da US16 estão cobertos por esta tarefa.

## Apontamentos bloqueantes

Nenhum. Evidência de execução: `npm run test:ci` em `apps/web` → **26 arquivos / 219 testes, todos verdes** (incluindo os 3 testes novos do `auth.interceptor.spec.ts`). `npm run build` não foi executado neste parecer (negado pela allowlist de shell); o build do `ng test` compilou a aplicação sem erros. Não há apontamento bloqueante com evidência no diff (`git diff 169048a3f395a82ae9b180e6430459a813d232ff` + arquivos novos em `apps/web/src/app/core/interceptors/` + `app.config.ts`).

## Observações de escopo

- Diff da tarefa limitado aos arquivos previstos em `plan.md` (Tarefa 7): `auth.interceptor.ts`, `auth.interceptor.spec.ts` e `app.config.ts`. Nenhum arquivo fora do previsto foi tocado. O hedge "se necessário" de `endereco.service.spec.ts` não se confirmou necessário — a cobertura do ViaCEP foi feita no interceptor, dentro do previsto.
- O registro em `app.config.ts` está correto para a stack declarada (`provideHttpClient(withInterceptors([authInterceptor]))`).
- Sugestão não bloqueante (fora do campo de prova do CA11): o plano pedia no teste do primeiro RED também "que chamadas do client Supabase não passem pelo HttpClient" — coberto por design (`@supabase/supabase-js` usa `fetch` direto, não o `HttpClient`), sem asserção possível/needed via `HttpTestingController`.
- Divergência de nomenclatura/comparação com o snippet canônico de `docs/architecture.md` (ID23, linha 224, `token && req.url.startsWith(API_URL)`) — implementação usa `token === null || !req.url.startsWith(API_URL)`. Equivalente neste contrato (`accessToken` é `string | null`), mas é ponto de style/robustez que o revisor de código poderia consolidar. Não bloqueante para a conformidade.
