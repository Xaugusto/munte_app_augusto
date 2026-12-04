NÃO APROVADO

# Parecer de Conformidade — Tarefa 2 (rodada 2)

**Veredito:** NÃO APROVADO

## Critérios verificados

| Critério (spec/plano/tarefa/triage) | Situação | Onde |
| --- | --- | --- |
| `solicitarLink` chama `signInWithOtp` com `emailRedirectTo` derivado de `window.location.origin` | atendido | `apps/web/src/app/core/services/auth.service.ts:49-58`; prova em `auth.service.spec.ts:54-62` |
| CA9 — `gmail.com` e `@utfpr.edu.br` rejeitados por igualdade exata, sem chamar o client | atendido | `auth.service.ts:44-47,112-115`; `auth.service.spec.ts:80-89` |
| CA10 — erro 429 produz “Muitos pedidos de link. Aguarde alguns minutos e tente novamente.” | atendido | `auth.service.ts:8-9,60-66,93-97`; `auth.service.spec.ts:91-100` |
| CA10 — erro sem rede (retornado ou rejeitado) produz “Não foi possível enviar o link. Verifique sua conexão e tente novamente.” | atendido | `auth.service.ts:10-11,65,98-100`; `auth.service.spec.ts:102-115` |
| CA2 — repetir o mesmo e-mail aponta para o mesmo usuário | atendido (com ressalva — ver sugestão 1) | `auth.service.spec.ts:117-139`; `auth.service.ts:42-63` |
| Shims legados: `solicitarLink(email): Observable<string>` com `?token=` e `confirmarLink(token)` com `'valido'` | atendido | `auth.service.ts:42-81`; `auth.service.spec.ts:64-68,166-189`; consumidores em `features/auth/login/login.ts:34-35` e `features/auth/auth-callback/auth-callback.ts:19-21` |
| `// TODO #48` no envio e `// TODO #49` na validação de domínio | atendido | `auth.service.ts:44,51` |
| Não grava mais `magicLinks` no json-server no pedido do link | atendido | `auth.service.ts:1-3,42-66` (sem `HttpClient`/`API_URL`/POST); spec sem `HttpTestingController` |
| Triage R1 #2 — token exportado apenas de `supabase-client.ts`, sem `supabase-client.token.ts` | atendido | `supabase-client.ts:6-9`; `git status --short` não lista arquivo de token |
| Triage R1 #4 — client injetado diretamente como campo, sem `Injector`/`runInInjectionContext` | atendido | `auth.service.ts:35` |
| Triage R1 #5 — correção visível dos parâmetros `_url`/`_chave` | atendido no diff, **não verificado na execução** | `supabase-client.spec.ts:11-13` |
| Fecha verde — `npm run test:ci` | **não atendido** | ver apontamento 1 |
| Fecha verde — `npm run build` e `npm run lint` | não verificado (comando não liberado) | ver “Verificações não executadas” |

## Apontamentos bloqueantes

1. **A suíte continua vermelha: o apontamento aceito na triagem R1 #1 não foi fechado** — `apps/web/src/app/core/services/supabase-client.ts:6-9` e `apps/web/src/app/core/services/supabase-client.spec.ts:22-30`
   Critério violado: plano, Tarefa 2, “Fecha verde: `npm run test:ci` e `npm run build`”; `docs/architecture.md` §3; decisão R1 #1 — *“Reverter a extração do token e manter a suíte 100% verde.”*
   Evidência do diff: o arquivo `supabase-client.token.ts` foi removido corretamente, mas o token passou a nascer com `providedIn: 'root', factory: criarSupabaseClient` (`supabase-client.ts:6-9`) enquanto o teste da Tarefa 1 continua esperando que `criarSupabaseClient()` use o `createClient` mockado (`supabase-client.spec.ts:11-15,25-29`). Execução de `npm run test:ci` em `apps/web`: **1 arquivo falhou / 24 passaram; 1 teste falhou / 197 passaram**, com `AssertionError: expected "vi.fn()" to be called 1 times, but got 0 times` em `supabase-client.spec.ts:25:26`, além do aviso `Multiple GoTrueClient instances detected in the same browser context`. Ou seja: o service da Tarefa 2 voltou a depender de um client cuja garantia da Tarefa 1 deixou de ser exercitada.

## Sugestões

1. **O teste de CA2 ainda é tautológico** — `apps/web/src/app/core/services/auth.service.spec.ts:117-139`. `expect(usuarios[0]).toBe(usuarios[1])` compara o mesmo objeto que o próprio `mockImplementation` inseriu em `usuarios` (`:120-123`); o service descarta `data.user` (`auth.service.ts:60-63`). A garantia efetivamente exercitada é o repasse do mesmo e-mail normalizado nas duas chamadas (`:129-136`). Vale trocar a asserção por igualdade do link retornado nas duas chamadas ou registrar explicitamente que a unicidade real continua sendo verificação manual da Tarefa 4. Isso já havia sido levantado como sugestão em R1 e não foi elevado pela triagem, por isso não o conto como bloqueante.
2. `switchMap` traduz o erro e `catchError` traduz novamente (`auth.service.ts:60-65`); hoje a tradução é idempotente, mas um único `catchError` deixaria o fluxo menos dependente disso.
3. `localStorage.clear()` nos hooks (`auth.service.spec.ts:32,51`) apaga também `munte.filtroBusca`; remover apenas `munte.sessao` evita acoplar a chave alheia.

## Verificações não executadas

- O comando composto `npm run test:ci && npm run build && npm run lint` foi **negado pela configuração de permissões do harness** (só `npm run test*` está liberado). Rodei `npm run test:ci` isoladamente; **`npm run build` e `npm run lint` não rodaram**, então o parecer fica incompleto quanto a esses dois critérios de fechamento, inclusive o item 5 da triagem. A correção dos parâmetros `_url`/`_chave` está visível no diff, mas não posso afirmar que `lint` passou verde.
