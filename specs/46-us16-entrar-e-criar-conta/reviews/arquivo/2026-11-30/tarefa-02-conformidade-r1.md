APROVADO

# Parecer de Conformidade — Tarefa 2

**Veredito:** APROVADO

## Critérios verificados

| Critério (da spec/plano) | Situação | Onde |
| --- | --- | --- |
| Tarefa 2 — `solicitarLink` chama `signInWithOtp` com `emailRedirectTo` montado de `window.location.origin` | atendido | `apps/web/src/app/core/services/auth.service.ts:50-59`; prova em `auth.service.spec.ts:54-62` |
| Tarefa 2 — normalização do e-mail antes do envio | atendido | `auth.service.ts:44`; `auth.service.spec.ts:71-78` |
| CA9 — `gmail.com` e `@utfpr.edu.br` rejeitados por igualdade exata, sem chamar o client | atendido | `auth.service.ts:45-48,106-109`; `auth.service.spec.ts:80-89` |
| CA10 — erro 429 produz “Muitos pedidos de link. Aguarde alguns minutos e tente novamente.” | atendido | `auth.service.ts:9-10,87-91`; `auth.service.spec.ts:91-100` |
| CA10 — erro sem rede (`status: 0` ou rejeição `TypeError`) produz “Não foi possível enviar o link. Verifique sua conexão e tente novamente.” | atendido | `auth.service.ts:11-12,92-93,98-104`; `auth.service.spec.ts:102-115` |
| CA2 — repetir o mesmo e-mail aponta para o mesmo usuário no cliente falso | atendido | `auth.service.spec.ts:117-139`; o service não altera o e-mail entre chamadas (`auth.service.ts:44,55-58`) |
| Shims — `solicitarLink(email): Observable<string>` e `confirmarLink(token)` mantidos | atendido | `auth.service.ts:43,68-71`; `auth.service.spec.ts:64-69,161-165` |
| Cliente injetado por token, provider substituível por objeto falso com `vi.fn` | atendido | `supabase-client.ts:1-18`, `supabase-client.token.ts:1-4`; `auth.service.spec.ts:33-47` |
| Comentários `// TODO #48` no envio e `// TODO #49` na validação de domínio | atendido | `auth.service.ts:45` e `auth.service.ts:52` |
| Não grava mais `magicLinks` no json-server no pedido do link | atendido | `auth.service.ts:43-66` (sem `HttpClient`/`API_URL`/POST); `auth.service.spec.ts` sem `HttpTestingController` |
| Fecha verde — `npm run test:ci` | atendido | 25 arquivos / 196 testes passaram |
| Fecha verde — `npm run build` | não verificado | comando bloqueado pela configuração de permissões do harness (ver sugestão 1) |

Fora desta tarefa: UI de envio/excesso de envios (Tarefa 3), conclusão no callback e link inválido/expirado (Tarefa 4), guard e interceptor (Tarefas 5 e 7), remoção final de legado (Tarefa 8).

## Apontamentos bloqueantes

Nenhum.

## Sugestões

1. **`npm run build` não foi executado.** O comando composto `npm run test:ci && npm run build` foi negado pelo harness; apenas `npm run test:ci` rodou e passou. O parecer fica, portanto, incompleto quanto à metade “build” do fecha verde — não é um apontamento de código, mas de verificação.
2. Em `auth.service.spec.ts:117-139`, a igualdade `expect(usuarios[0]).toBe(usuarios[1])` é decidida pelo próprio `mockImplementation` (`:120-123`); a garantia efetivamente exercitada pelo service é o envio do mesmo e-mail normalizado nas duas chamadas (`:129-136`). A verificação real de conta única em Supabase permanece manual, como previsto na Tarefa 4 do plano.
3. `supabase-client.token.ts` é um arquivo novo fora da lista literal de “Arquivos previstos” da tarefa. É coerente com a decisão técnica do plano (token de injeção em `core/services/`) e não altera comportamento, apenas não estava enumerado no plano.
4. Dois marcadores `// TODO #25` que existiam em `solicitarLink`/`confirmarLink` foram removidos nesta tarefa; permanece o marcador da sessão em `auth.service.ts:38`, suficiente para o teste da Tarefa 8 continuar falhando antes dela. O plano previa a remoção completa apenas na Tarefa 8.
