NÃO APROVADO

# Parecer de Código — Tarefa 2

**Veredito:** NÃO APROVADO

## Apontamentos (bloqueiam)

1. **A tarefa não fecha verde: teste da Tarefa 1 quebrado pelo diff** — `apps/web/src/app/core/services/supabase-client.ts:5-7`, `apps/web/src/app/core/services/supabase-client.spec.ts:22-29`, `apps/web/src/app/core/services/supabase-client.token.ts` (novo no diff)
   Regra violada: plano, Tarefa 2, "Fecha verde: `npm run test:ci` e `npm run build`"; `docs/architecture.md` §3 (Vitest/`test:ci`); `.agents/rules/utf-rules.md` §4 (TDD).
   Evidência do diff: `supabase-client.ts` passa a importar o token de `./supabase-client.token` e a reexportá-lo (`export { SUPABASE_CLIENT } from './supabase-client.token';`), alterando exatamente o grafo de módulos do teste que mocka `createClient`. Executei `npm run test:ci`: **1 arquivo falhou, 1 teste falhou, 195 passaram** — `AssertionError: expected "vi.fn()" to be called 1 times, but got 0 times` em `expect(createClient).toHaveBeenCalledTimes(1)`.
   Prejuízo concreto: o critério de fechamento não é atendido e a garantia da Tarefa 1 (factory lê `environment.supabase.url`/`publishableKey`) deixa de existir justamente quando o AuthService passa a depender desse client. Quem implementar a Tarefa 3 começa sobre suíte vermelha.

2. **Token de injeção extraído para novo arquivo fora do escopo previsto, criando duas fontes de import** — `apps/web/src/app/core/services/supabase-client.token.ts:1-4`, `supabase-client.ts:5-7`, `auth.service.ts:4` vs. `auth.service.spec.ts:4`
   Regra violada: plano, Tarefa 2, "Arquivos previstos: `core/services/auth.service.ts` + spec, `core/services/supabase-client.ts`, comentários `// TODO #48` ... `// TODO #49`"; revisor de código, "abstração criada para um caso só — indireção sem ganho" e "duplicação de regra que já existe em outro lugar do repo".
   Evidência do diff: o token já vivia em `supabase-client.ts` (linha removida no diff); agora o production code importa de `./supabase-client.token` e o spec importa `SUPABASE_CLIENT` de `./supabase-client`, que o reexporta. Não há ganho funcional: importar `supabase-client.ts` no teste não executava `createClient`.
   Prejuízo concreto: dois caminhos válidos para o mesmo `InjectionToken`; uma futura troca em um caminho pode divergir do outro. É também a mudança estrutural que antecede o item 1.

3. **Os "shims compatíveis" mudaram o contrato e quebram os consumidores que deveriam proteger** — `auth.service.ts:50,62,68-71`, `auth.service.spec.ts:64-69,161-165`
   Regra violada: plano, "Decisões técnicas" (linha 8: "a API pública antiga é mantida até o consumidor ser trocado ... Não há tarefa que troque service e consumidor em momentos diferentes sem um shim compatível"); `docs/architecture.md` §2.1 (fluxo de retorno do link).
   Evidência do diff: `solicitarLink` passa a emitir `of(emailRedirectTo)`, ou seja, `${origin}/auth/callback` **sem** `?token=` — e o próprio spec novo afirma `expect(link).not.toContain('token=')` (linha 68). `confirmarLink` passa a ser `void token; return of('invalido')` (linhas 68-71).
   Prejuízo concreto: (a) `features/auth/login/login.ts:34-35` ainda publica o retorno como link clicável e `login.spec.ts:121` espera `href` com token — entre as Tarefas 2 e 3 o aluno clica num link que leva a bloqueio; (b) `features/auth/auth-callback/auth-callback.ts:19-25` só navega para `/inicio` quando recebe `'valido'` — com o service real o callback nunca conclui até a Tarefa 4. Os specs atuais não percebem porque injetam `AuthService` falso (`login.spec.ts:30`, `auth-callback.spec.ts:18-23`).

4. **Client resolvido por contexto de injeção manual em cada chamada, com `Injector` extra** — `auth.service.ts:36,73-75`
   Regra violada: `docs/architecture.md` §1 ("Dependency Injection: `inject()`", não injeção via construtor) e ID15 ("Services com `inject()` — `private rideService = inject(RideService);` em `core/services/`"); revisor de código, indireção sem ganho.
   Evidência do diff: `private readonly injector = inject(Injector)` mais `private client(): SupabaseClient { return runInInjectionContext(this.injector, () => inject(SUPABASE_CLIENT)); }`, chamado dentro de `defer()` a cada `solicitarLink`.
   Prejuízo concreto: o singleton passa a ter dois mecanismos de DI e o token deixa de ser resolvido uma única vez na construção; um override de provider aplicado após a criação do service passa a alterar o client no meio do fluxo, comportamento diferente dos demais services de `core/services/`.

## Sugestões (não bloqueiam)

- `switchMap(({ error }) => error ? throwError(() => this.erroTraduzido(error)) : ...)` seguido de `catchError(... erroTraduzido ...)` traduz o mesmo erro duas vezes (`auth.service.ts:61-64`). Um único `catchError` cobre os dois caminhos e não depende da tradução ser idempotente.
- O teste de CA2 é tautológico: `expect(usuarios[0]).toBe(usuarios[1])` (`auth.service.spec.ts:137`) compara o mesmo objeto que o próprio mock inseriu na linha 121; o serviço descarta `data.user` (`auth.service.ts:61`). A garantia real vem do `shouldCreateUser` do Supabase, que o plano já manda verificar manualmente na Tarefa 4 — vale trocar a asserção por uma sobre o service ou registrar explicitamente que o teste só cobre o repasse do e-mail.
- `erroTraduzido` devolve `new Error(String(erro))` (`auth.service.ts:95`) para qualquer valor não-`Error`; um objeto simples vira `[object Object]` na mensagem repassada ao `ErrorHandler`.
- `localStorage.clear()` no `beforeEach`/`afterEach` (`auth.service.spec.ts:32,51`) apaga também `munte.filtroBusca` (documentado em `architecture.md` §8). Remover só `munte.sessao` evita acoplar o teste a chaves alheias.
- A suíte de `autenticado()` foi removida sem substituta; o método continua existindo e sendo usado por `core/guards/auth.guard.ts:6`. Um teste mínimo de regressão evita descobrir uma quebra só na Tarefa 4.

## Observações fora do escopo deste diff

- Não aponto a permanência de `munte.sessao`, `TODO #25` e dos helpers `gravarSessao`/`lerSessao` (`auth.service.ts:38,77-85`): o plano (linha 9 e Tarefa 8) determina explicitamente que esses artefatos só são removidos na Tarefa 8, para que o teste dela falhe antes.
- `npm run build` **não foi executado**: o harness não libera esse comando (o perfil permite apenas `npm run test*`). O critério "Fecha verde" foi verificado somente para `npm run test:ci` — e falhou no item 1.
- Candidatos a Issue de manutenção: nenhum novo identificado. Os apontamentos acima são todos introduzidos ou agravados por este diff.
