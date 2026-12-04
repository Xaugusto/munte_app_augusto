**Veredito:** APROVADO.

**O que a tarefa exigia estava cumprido no diff:** Sim. A Tarefa 7 ("enviar o token só para a API do app", CA11) entregou o esperado:
- `apps/web/src/app/core/interceptors/auth.interceptor.ts:6` — interceptor funcional (`HttpInterceptorFn`) com `inject(AuthService).accessToken()`; anexa `Authorization: Bearer <token>` via `req.clone({ setHeaders })` somente quando há token (sessão ativa) E `req.url.startsWith(API_URL)` (`auth.interceptor.ts:10`); sem sessão ou URL fora da API (ViaCEP) repassa a requisição sem header.
- `apps/web/src/app/app.config.ts:13` — `provideHttpClient(withInterceptors([authInterceptor]))` registrou o interceptor.
- `apps/web/src/app/core/interceptors/auth.interceptor.spec.ts:34,44,56` — cobriu CA11: API_URL com sessão → `Bearer token-da-sessao`; API_URL sem sessão → sem header; ViaCEP com sessão → sem header.
- O `endereco.service.spec.ts` não precisou mudar (ViaCEP nunca casa com `API_URL`).

**Lista de apontamentos:**

- Bloquantes: nenhum.
- Sugestões não bloqueantes:
  1. `apps/web/src/app/core/interceptors/auth.interceptor.ts:10` — a condição `token === null` poderia ser `!token` (ou a fórmula literal do `docs/architecture.md` ID23: `token && req.url.startsWith(API_URL)`). Hoje é equivalente na prática, pois o token só é publicado quando há sessão válida; sem impacto, mas alinhamento total com a régua.
  2. `apps/web/src/app/core/interceptors/auth.interceptor.ts:10` — `startsWith(API_URL)` é casamento por prefixo; para restrição estrita de host/path, avaliar comparação exata. Sugestão.
  3. `apps/web/src/app/core/interceptors/auth.interceptor.spec.ts` — o plano pedia também prova de que "chamadas do client Supabase não passam pelo HttpClient"; o spec desta tarefa não tem esse teste explícito (é garantia de design — o supabase-js usa fetch; coberto indiretamente em `auth.service.spec.ts`). Sugestão de checklist, não bloqueante.
  4. Evidência: `git diff 169048a...` não listou os arquivos novos (`apps/web/src/app/core/interceptors/` apareceu como untracked no `git status`); a revisão leu o conteúdo manualmente.

**Observação fora do escopo deste diff:** `apps/web/src/app/core/services/auth.service.ts:7` e `:183` mantêm `CHAVE_DA_SESSAO`/`lerSessao` e o `TODO #25` — pertencem à Tarefa 8 (remoção do login simulado/legado).

**Conclusão:** a tarefa exigia estava cumprida no código entregue para a Tarefa 7. Não executei `npm run test:ci`/build neste passagem por se tratar de somente leitura.
