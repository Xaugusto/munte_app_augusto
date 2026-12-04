# Parecer de Código — Tarefa 4

**Veredito:** APROVADO

## Conformidade verificada (regras estritas `01-angular-strict-rules.md` + `architecture.md`)
- **Standalone:** `AuthCallback` não declara `standalone: true`; nenhum `NgModule`. OK.
- **Control flow:** template migrado de `@if` para `@switch`/`@case`/`@default` (`auth-callback.html:2-33`); nenhum `*ngIf`/`*ngFor`. Sem lista, `track` não se aplica. OK.
- **Injeção:** componentes e service usam `inject()` (`auth-callback.ts:17-19`, `auth.service.ts:50`); sem injeção por construtor. OK.
- **Estado:** `estado`, `sessaoAtual`, `tokenAtual` são `signal()`; `autenticado` é `computed()` (`auth.service.ts:51-58`). OK.
- **TypeScript estrito:** nenhum `any` no diff; o único cast de sessão é `as unknown as Session` em teste, sem `any`. OK.
- **Estilo:** sem `.css`/`.scss` por componente e sem `style="..."`. O `text-white` do botão (`auth-callback.html:22`) está literalmente previsto em `docs/design-tokens.md:162` (estado normal do botão primário), portanto não é cor solta. OK.
- **Camadas:** `AuthCallback` só fala com `AuthService`; nenhum import de `@supabase/supabase-js` em `features/`. O client segue encapsulado em `core/services/auth.service.ts`, conforme `architecture.md §2.1` / ID21. OK.

## Apontamentos (bloqueiam)
Nenhum. O código respeita `architecture.md` (Signals/Standalone/`inject()`, sessão encapsulada no `AuthService`, componentes sem acesso ao client) e fecha o teste com `npm run test:ci` verde (25 arquivos / 204 testes) em `/home/augusto/aulas/web/munte_app/apps/web`.

## Sugestões (não bloqueiam)
- **`falhaDeComunicacao` é um booleano mutável resetado por qualquer evento de auth** — `auth.service.ts:102-103` e `132-135`. O `onAuthStateChange` dispara `INITIAL_SESSION` (em erro, com `null` — confirmado no client instalado, `auth-js/.../GoTrueClient.ts:4423-4455`), e o callback zera a flag. Hoje a ordem tende a preservar o resultado correto, mas a classificação CA6 (falha de comunicação) vs. CA9 (link inválido) passa a depender de ordem de microtasks não garantida. Sugestão: tornar a falha um resultado local de `restaurarSessao()` (ou signal dedicado) e não zerá-la em evento de sessão nula.
- **`linkRecusadoPelaUrl()` é código novo sem teste e lê `window` diretamente** — `auth.service.ts:149-155`. O ramo de `error`/`error_code` não é exercitado por nenhum spec; se o supabase-js limpar o hash antes da checagem, o método vira código morto silencioso. Sugestão: receber a URL/DOCUMENT por parâmetro e cobrir o ramo em `auth.service.spec.ts`.
- **`catch {}` descarta a causa da falha** — `auth.service.ts:104-107`. A mensagem ao usuário está correta, mas a exceção original some; encaminhar para `ErrorHandler`/log melhora o diagnóstico de CA6 em produção.
- **Duas cópias da mesma mensagem de usuário** — `LinkInvalidoError`/`FalhaAoConcluirAcessoError` em `auth.service.ts:34-46` e o texto fixo em `auth-callback.html:5` e `17`. Como cada camada é verificada pelo seu próprio spec (serviço x constante do teste), uma alteração de copy em um lado não quebra o outro e pode divergir. É o mesmo padrão já aceito no `Login` (`login.html:24-40`), então trato como convenção do repo, não como regressão desta tarefa.
- **Fallback de erro desconhecido deixa a tela presa em "Confirmando seu acesso"** — `auth-callback.ts:42-43`. `ErrorHandler` só registra; não há transição de estado nem retry. Hoje é inalcançável (o serviço só lança os dois erros previstos), mas mapear o desconhecido para `'falha-de-comunicacao'` daria saída ao usuário. Também é padrão herdado do `Login`.
- **`sessaoAtual` e `tokenAtual` são signals independentes** — `auth.service.ts:51-52`, escritos juntos só em `publicarSessao` (`138-147`). Nada impede uma futura escrita deixar `autenticado() === true` com `accessToken() === null`. Derivar o token de uma única fonte (ou documentar a invariante) reduz esse risco.
- **Acoplamento do spec do callback ao texto da tela Início** — `auth-callback.spec.ts:66`. `toContain('Você entrou como ...')` faz a suíte do callback quebrar se a copy de `Inicio` mudar, embora o comportamento do callback não. A exigência da tarefa ("navega para `/inicio` com o e-mail real") já é coberta por `Router.url` + `sessao`; o texto pode ficar em `inicio.spec.ts`.
- **Sobra de `localStorage.clear()` nos specs do serviço** — `auth.service.spec.ts:76-83, 173-180, 234-241`, embora o `AuthService` já não use `localStorage` neste fluxo. Limpeza inofensiva, hoje sem efeito.

## Observações fora do escopo deste diff
- `auth.guard.ts:5-6` ainda decide de forma síncrona; `architecture.md §2.1` / ID19 exigem que o guard aguarde `restaurarSessao()` antes de decidir. Fica para a Tarefa 5.
- `app.routes.ts:42-47` (`ofertas/:id`) continua sem `canActivate`; também é escopo da Tarefa 5.
- Os arquivos previstos `features/inicio/inicio.{ts,html,spec.ts}` e `app.routes.ts` não aparecem no diff, mas já satisfazem a tarefa: `inicio.ts:9` consome `AuthService.sessao`, `inicio.spec.ts:19-26` prova o e-mail e `app.routes.ts:17-21` já tem a rota pública do callback e o guard em `inicio`. Não é lacuna.
- `lerSessao`/`CHAVE_DA_SESSAO` (`auth.service.ts:157-161`) ficaram sem chamador após a troca para a sessão do supabase-js; a remoção está prevista para a Tarefa 8 (`TODO #25`), então é dívida intencional, não regressão.
- `npm run build` não está na lista de comandos liberados deste ambiente de revisão; só executei `npm run test:ci` (verde). A compilação dos 25 specs já cobre o transpile de todos os arquivos alterados.
