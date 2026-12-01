APROVADO

# Parecer de Código — Tarefa 2 (rodada 2, após triagem)

**Veredito:** APROVADO — nenhum apontamento bloqueante neste diff.

**Diff avaliado:** `git diff 1e1348ddcac089f181a9602e24b261e0fdb45dd7` — 6 arquivos: `auth.service.ts`, `auth.service.spec.ts`, `supabase-client.spec.ts` e os 3 artefatos de revisão/decisão da rodada 1 (estes últimos exigidos por `.agents/rules/utf-rules.md` §7). `git status --short` confirma `M` nos três arquivos de código/spec e `A` nos três artefatos; nenhum outro arquivo de `apps/web/src/` foi tocado.

**Comandos:**
- `npm run test:ci` em `apps/web`: **25 arquivos / 197 testes passaram**.
- `npm run build` e `npm run lint`: **não pude executar** — o harness negou a chamada que os incluía (perfil autoriza apenas `npm run test*`, `git diff/log/status`, `ls`, `cat`, `npx vitest/jest`). Rodei `npm run test:ci` isoladamente, conforme instruído. O “Fecha verde” está comprovado somente para `test:ci`; não há evidência de falha em `build`/`lint`, mas também não há confirmação deles.

## Confirmação do apontamento aceito na rodada 1 (não é bloqueio)

1. **`test:ci` vermelho em `supabase-client.spec.ts` — resolvido.**  
   Evidência do diff:
   ```diff
   -const createClient = vi.hoisted(() =>
   -  vi.fn((_url: string, _chave: string) => ({ cliente: 'mockado' })),
   -);
   +const createClient = vi.hoisted(() =>
   +  vi.fn((url: string, chave: string) => ({ cliente: 'mockado', url, chave })),
   +);
   ...
   -  it('o factory lê environment.supabase.url e environment.supabase.publishableKey', () => {
   +  it('o factory lê environment.supabase.url e environment.supabase.publishableKey', async () => {
   +    vi.resetModules();
   +    const { criarSupabaseClient } = await import('./supabase-client');
   ```
   Os parâmetros do mock passam a ser usados (sem pendência de lint) e `vi.resetModules()` + import dinâmico reavaliam o módulo sob o mock, fazendo `createClient` ser chamado. As asserções `toHaveBeenCalledTimes(1)` e `toHaveBeenCalledWith(environment.supabase.url, environment.supabase.publishableKey)` foram preservadas (`supabase-client.spec.ts:24-28`). A alteração ficou estritamente dentro da exceção autorizada pelo orquestrador e a suíte ficou verde.

## Apontamentos (bloqueiam)

Nenhum. Verificações que sustentam o parecer, todas com evidência no diff:

- **Injeção e camada:** `auth.service.ts:37` mantém `inject(SUPABASE_CLIENT, …)` como campo, sem `Injector`/`runInInjectionContext`; `supabase-client.ts:6` segue sem `providedIn: 'root'` e `app.config.ts:13` é o único registro de produção. `core/services` não importa `features/*` nem `shared/*` (`architecture.md` §4; regra 01, item 3).
- **Paradigma Angular 20+ e tipagem:** estado em `signal()`/`computed()` (`auth.service.ts:40-43`), RxJS `from(envio)` apenas na fronteira assíncrona da Promise do supabase-js (`:60-77`); não há `any`, decorador `@Input/@Output`, NgModule, `*ngIf` ou valor solto de estilo no diff (`architecture.md` §1; regra 01, itens 1–2).
- **Auth e segurança:** `signInWithOtp({ email, options: { emailRedirectTo } })` com `window.location.origin` (`:60-64`), token `crypto.randomUUID()` efêmero em memória anexado como `?token=` (`:56,75`), `confirmarLink` consome uma única vez sem gravar sessão ou `magicLinks` (`:80-84`); `auth.service.spec.ts:210-222` prova isso com spy em `Storage.prototype.setItem`. `// TODO #49` em `:47` e `// TODO #48` em `:59` estão nos pontos pedidos. Nenhuma URL/chave de ambiente hardcoded; nenhum `sb_secret_` no diff (`architecture.md` §2.2).
- **Erros e domínio:** rejeição de `gmail.com`, `@utfpr.edu.br` e sufixo inválido sem chamar o client (`auth.service.ts:48-50,99-102`; spec `:130-142`); 429 e falha de rede, tanto em `{ error }` quanto em promise rejeitada, com as mensagens fixas (`:21-33,91-96`; spec `:144-188`).
- **Escopo:** além dos arquivos previstos, apenas `supabase-client.spec.ts` foi tocado, e só para o mock do apontamento aceito. Os três artefatos novos em `specs/.../reviews/` são obrigatórios pela constituição UTF-SDD, não código de feature.

## Sugestões (não bloqueiam)

Já registradas no parecer `tarefa-02-codigo-r1.md` e não promovidas na triagem; permanecem como sugestão:

- `auth.service.ts:37,52-54` — `inject(SUPABASE_CLIENT, { optional: true })` com fallback para `FalhaDeRedeError` desvia da instrução literal `inject(SUPABASE_CLIENT)` e transforma provider esquecido em “verifique sua conexão”. Como `app.config.ts:13` sempre registra o provider e os specs fornecem o fake, não bloqueia; injeção obrigatória preservaria o fail-fast.
- `auth.service.ts:80-83` — `this.tokenEfemo = null` ocorre também em tentativa inválida; um link adulterado aberto antes do válido queima o token pendente. “Invalidando-o após o uso” sugeria consumir só após validação válida.
- `auth.service.ts:91-96` — todo erro que não é `status === 429` vira `FalhaDeRedeError`, incluindo 400/500 do Supabase; o teste de não-rotulação de 500 existia no diff anterior e foi removido. Usuário com erro real de cadastro/SMTP vê mensagem de conexão.
- `auth.service.spec.ts:115-128` — o teste chamado CA2 prova apenas que o mesmo e-mail normalizado é repassado duas vezes; o fake devolve `user: null` nas duas, então não prova “mesmo usuário” (verificação manual prevista só na Tarefa 4, `plan.md:43`). Vale renomear o teste.
- `auth.service.spec.ts:92,100,197,207` — `localStorage.clear()` apaga também `munte.filtroBusca`, documentado em `architecture.md` §8; `removeItem('munte.sessao')` deixaria o teste isolado sem afetar chave alheia.
- `auth.service.ts:57,63,75` — o `?token=` entra apenas no link devolvido à tela; `emailRedirectTo` vai sem ele. Atende ao shim atual, mas se o SMTP da #48 for configurado antes da Tarefa 4, o link real do e-mail chegará ao callback sem token.
- `auth.service.ts:40-43` — `sessao`/`autenticado` continuam derivando de `munte.sessao` e perderam a suíte de regressão que existia; o estado ainda é usado por `auth.guard.ts`. Um teste mínimo de não-regressão evita descobrir a quebra só nas Tarefas 5/8.

Sugestão nova, decorrente da leitura do diff atual:

- `auth.service.spec.ts:94,110-112` — o spy em `crypto.randomUUID` com valor fixo e a asserção de contagem acoplam o teste ao gerador específico. Capturar o token via `tokenDoLink(link)` (já usado em `:73-79`) preservaria a garantia “não é o e-mail” sem quebrar se a geração aleatória mudar.

## Observações fora do escopo deste diff

- `MuitosPedidosError` (`auth.service.ts:28-33`) ainda não é tratado em `login.ts:36-46`, que conhece apenas `EmailNaoPermitidoError` e `FalhaDeRedeError`; um 429 real cai no `ErrorHandler` até a Tarefa 3 (`plan.md:37`). Não é defeito introduzido aqui.
- `TODO #25`, `CHAVE_DA_SESSAO`, `lerSessao()` e a coleção `magicLinks` no `db.json` permanecem por decisão explícita do plano (Tarefa 8).
- `supabase-client.ts` e `app.config.ts` não aparecem no diff; foram conferidos no estado atual e estão conformes ao texto da tarefa.
- Candidato a Issue de manutenção: nenhum novo. Não há violação de camada, `any`, segredo ou valor solto de estilo introduzido neste diff.
