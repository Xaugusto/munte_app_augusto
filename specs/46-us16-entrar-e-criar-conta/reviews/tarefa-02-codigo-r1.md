APROVADO

# Parecer de Código — Tarefa 2 (rodada 1 após replanejamento)

**Veredito:** APROVADO para a revisão de código. Conformidade funcional com a spec é do revisor de conformidade.

**Diff avaliado:** `git diff 1e1348ddcac089f181a9602e24b261e0fdb45dd7` — 3 arquivos: `auth.service.ts`, `auth.service.spec.ts`, `supabase-client.spec.ts`. Worktree sem arquivos novos não rastreados.

**Verificação de comandos:**
- `npm run test:ci` em `apps/web`: **25 arquivos / 197 testes passaram**.
- `npm run build` e `npm run lint`: **não executados** — o harness nega ambos (perfil permite só `npm run test*`, `git diff/log/status`, `ls`, `cat`). O critério "Fecha verde" fica, portanto, **incompleto nesses dois comandos**; não há evidência de que falhem, mas também não há confirmação.

## Apontamentos (bloqueiam)

Nenhum apontamento bloqueante identificado neste diff.

Os bloqueios das rodadas arquivadas foram efetivamente removidos, com evidência no diff atual:

1. **Token deixou de ser o e-mail.** Onde a rodada 2 tinha `` ?token=${encodeURIComponent(emailNormalizado)} `` e `gravarSessao(...)`, o diff agora produz `crypto.randomUUID()` em `auth.service.ts:56`, devolve `` `${urlDeRetorno}?token=${token}` `` em `:75`, e `confirmarLink` em `:80-83` apenas compara o valor e devolve `'valido' | 'invalido'` — sem tocar `localStorage` nem criar sessão. O spec formaliza isso em `auth.service.spec.ts:210-222` (`token !== EMAIL`, spy em `Storage.prototype.setItem` sem chamada a `munte.sessao`).
2. **DI ao campo, sem `Injector`/`runInInjectionContext`.** `auth.service.ts:37` usa `inject(SUPABASE_CLIENT, ...)` como campo; `supabase-client.ts:6` continua sem `providedIn: 'root'` e `app.config.ts:13` segue como único registro de produção. O teste em `auth.service.spec.ts:235-240` prova que o token não é resolvido sem provider.
3. **Shim compatível com login/callback.** O link devolvido tornou a conter `?token=` (`auth.service.spec.ts:110`), o que mantém o `href` clicável esperado por `login.spec.ts:121` e o `confirmarLink(this.token())` de `auth-callback.ts:19` funcionando até as Tarefas 3 e 4.
4. **Sem indireção fora do escopo.** Não há `supabase-client.token.ts` nem segunda fonte de import; a única alteração em `supabase-client.spec.ts:11` (remoção dos parâmetros não usados do mock) está dentro da exceção autorizada pelo orquestrador.
5. **Erros e domínio.** `// TODO #49` em `auth.service.ts:47` e `// TODO #48` em `:59` estão nos pontos pedidos; rejeição de `gmail.com`/`@utfpr.edu.br` sem chamar o client em `auth.service.spec.ts:130-142`; 429 e falha de rede, tanto em `{ error }` quanto em promise rejeitada, em `:144-188`. Não há segredo no diff; `emailRedirectTo` usa `window.location.origin`, como o plano determina.

## Sugestões (não bloqueiam)

- `auth.service.ts:37,52-54` — `inject(SUPABASE_CLIENT, { optional: true })` com fallback para `FalhaDeRedeError` desvia da instrução literal `inject(SUPABASE_CLIENT)` e transforma erro de configuração (provider esquecido) em "verifique sua conexão". Hoje `app.config.ts:13` sempre registra o provider e todos os specs que injetam o `AuthService` real fornecem o fake, por isso não bloqueia; mas remove o fail-fast que o token sem `providedIn` deveria dar. Preferir injeção obrigatória.
- `auth.service.ts:80-83` — `this.tokenEfemo = null` é executado mesmo quando o token é inválido. Um link antigo/adulterado aberto antes do válido queima o token pendente, e o aluno precisa pedir outro. "Consumir uma única vez" sugeria invalidar após o uso válido.
- `auth.service.ts:91-96` — todo erro que não é `status === 429` vira `FalhaDeRedeError`, incluindo `AuthApiError` 400/500 do Supabase. Antes do diff havia teste (`CA6: resposta de erro do servidor (500) não vira FalhaDeRedeError`) que impedia essa rotulação; ele foi removido. Usuário com erro real de cadastro/SMTP vê mensagem de conexão e entra em loop de tentativa.
- `auth.service.spec.ts:115-128` — o teste chamado CA2 prova apenas que o mesmo e-mail normalizado é repassado duas vezes ao client; o fake devolve `user: null` nas duas, então não prova "mesmo usuário". O plano já prevê verificação manual na Tarefa 4; vale renomear o teste para não dar falsa sensação de cobertura de CA2.
- `auth.service.spec.ts:92,100,197,207` — `localStorage.clear()` apaga também `munte.filtroBusca`, documentado em `architecture.md` §8. `removeItem('munte.sessao')` deixaria o teste isolado sem afetar chave alheia. Apontamento recorrente dos pareceres arquivados.
- `auth.service.ts:57,63,75` — o `?token=` entra apenas no link devolvido à tela; `emailRedirectTo` vai sem ele. Isso atende ao fluxo simulado atual, mas se o SMTP da #48 for configurado antes da Tarefa 4, o link real do e-mail chegará ao callback sem token e será rejeitado. Vale um comentário explícito no shim sobre essa limitação.
- `auth.service.ts:40-43` — `sessao`/`autenticado` continuam derivando de `munte.sessao` e perderam a suíte de regressão que existia; o método ainda é usado por `auth.guard.ts:6`. Um teste mínimo de não-regressão evita descobrir a quebra só nas Tarefas 5/8.

## Observações fora do escopo deste diff

- `MuitosPedidosError` (`auth.service.ts:28-33`) ainda não é tratado em `login.ts:36-46`, que conhece apenas `EmailNaoPermitidoError` e `FalhaDeRedeError`; com o service real, um 429 cai no `ErrorHandler` até a Tarefa 3. Isso está previsto no plano (`login.spec.ts` da Tarefa 3 cobre a mensagem), não é defeito introduzido aqui.
- `TODO #25`, `CHAVE_DA_SESSAO`, `lerSessao()` e a coleção `magicLinks` no `db.json` permanecem por decisão explícita do plano (Tarefa 8); não entram neste parecer.
- `supabase-client.ts` e `app.config.ts` não aparecem no diff; foram conferidos no estado atual porque a tarefa os cita, e estão corretos.
- Candidato a Issue de manutenção: nenhum novo. Não há violação de camada (`core/*` não importa `features/*`/`shared/*`), nem `any`, nem valores soltos de estilo, nem acesso ao client fora do `AuthService`.
