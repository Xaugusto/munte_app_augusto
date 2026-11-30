# Parecer de Conformidade — Tarefa 1

**Veredito:** APROVADO

A Tarefa 1 faz o que o plano pede e não muda nada que o usuário veja nas US12 e US01. As 129 provas passam, e nenhuma suíte que já existia foi enfraquecida. Não gravei nenhum arquivo.

Como verifiquei:
- Li o spec da US02, o plan.md (seção "Rotas e casca (ID18)" e o texto da Tarefa 1), o spec da US12 (com foco no CA7) e o spec da US01.
- Li o diff inteiro de `git diff 2041fdfb756ed63ab330a9d688c2e5fbfbd0496b`: 9 arquivos, todos no índice e nenhum fora dele.
- Rodei os testes pelo PowerShell, com `C:` maiúsculo, em `C:\Users\Gabriel\Desktop\munte_app\apps\web`: **18 arquivos de teste e 129 testes passaram, nenhum falhou.**

## Critérios verificados
| Critério (da spec / do plano) | Situação | Onde |
| --- | --- | --- |
| ID18: o `Shell` fica em `shared/components/shell/`, com `<app-header />`, `<main>` com `<router-outlet />` e `<app-footer />` | atendido | `apps/web/src/app/shared/components/shell/shell.ts:7-13`, `shell.html:1-5` |
| ID18: `app.routes.ts` com `{ path: '', component: Shell, children: [...] }`, todas as rotas de hoje como filhas e o redirect `''` → `inicio` com `pathMatch: 'full'` junto | atendido | `apps/web/src/app/app.routes.ts:6-43`. Os guards `authGuard` e `confirmarDescarteGuard` e a ordem `ofertas/nova` antes de `ofertas/:id` continuam como antes |
| ID18: o template do `App` fica só com `<router-outlet />` | atendido | `apps/web/src/app/app.html:1`, `app.ts` |
| Teste primeiro: `shell.spec.ts` usa as rotas reais e prova que `/entrar` e `/inicio` (com sessão) abrem dentro do `<main>` da casca, entre Header e Footer, e que a casca é a rota pai | atendido | `shell.spec.ts:51-89`. Dois testes conferem `routerState.root.firstChild.component === Shell` e o caminho `['', 'entrar']` e `['', 'inicio']`. Outros dois conferem os filhos `['app-header','main','app-footer']` e que `app-login` e `app-inicio` ("Você entrou como …") estão em `main` |
| US12 CA7: a tela abre no palco central, entre o cabeçalho e o rodapé | atendido (sem regressão) | O `app.spec.ts:20-35` agora usa as rotas reais em vez de uma rota de teste. Ele confere `app-root > [router-outlet, app-shell]`, `app-shell > [app-header, main, app-footer]` e o formulário Entrar dentro do `main`. A prova ficou equivalente ou mais forte |
| Não muda o layout visível (classes de layout que eram do host do `App`) | atendido | As classes `flex min-h-screen flex-col bg-background text-texto` saíram do host do `App` e foram para o host do `Shell` (`shell.ts:11`). O `<main class="flex-1 p-4 md:p-8">` ficou igual. O `styles.css` não tem nenhuma regra para `app-root`. Há uma prova em `shell.spec.ts:90-97` |
| US12 CA2, CA3 e CA4 (guard, callback, "Solicitar novo link") continuam verdes e com a mesma força | atendido | `auth.guard.spec.ts` e `auth-callback.spec.ts` não mudaram e passam (ver a observação abaixo) |
| US12 CA1, CA3, CA4 e CA6 (tela Entrar) continuam provando o mesmo | atendido | `login.spec.ts:36-43` trocou `navigateByUrl('/entrar', Login)` por `query(By.directive(Login))` com `expect(...).toBeTruthy()`. Continua exigindo que o `Login` esteja na tela, e as provas seguintes olham só o elemento do `Login`, como antes |
| US01 (formulário, CA1 a CA13) continua provando o mesmo | atendido | `ride-offer-form.spec.ts:83-96, 128-133` usam `telaDoFormulario` com `By.directive(RideOfferForm)` e uma prova de existência. A raiz das provas continua sendo só o formulário, sem a casca. O `canDeactivate` fica na rota filha, e as provas do CA6 passam |
| US01 CA1, CA2 e CA14 (detalhes) continuam com a mesma força | atendido | `ride-offer-detail.spec.ts` não mudou e passa (ver a observação abaixo) |
| Escopo: só os arquivos previstos e nenhum comportamento novo | atendido | Os 9 arquivos são os da lista da Tarefa 1. Não entrou rota `caronas`, link "Buscar caronas" nem nada das Tarefas 2 a 9 |

## Apontamentos

Nenhum bloqueante.

**Observação (não bloqueia):** três suítes que não mudaram (`auth.guard.spec.ts`, `auth-callback.spec.ts` e `ride-offer-detail.spec.ts`) continuam usando `harness.routeNativeElement`. Agora esse elemento é o `app-shell` inteiro, com Header e Footer, e não só a tela. Conferi se isso deixa alguma prova passar à toa:
- **Header** (`header.html`): tem apenas links para `/`, `/entrar` e `/ofertas/nova`. Não tem `[role="alert"]`, `[role="status"]` nem `<dl>`. Também não tem os textos "Você entrou como", "Solicitar novo link", "Oferta publicada." ou "Acesso bloqueado".
- **Footer**: tem só o texto institucional.
- **CA14 da US01**: a prova procura um link com `href="/inicio"`. O logo do Header leva a `/`, então ele não satisfaz essa prova.

Hoje nenhuma prova ficou enfraquecida. O risco aparece quando o Header ganhar links novos, como o "Buscar caronas" da Tarefa 2: uma consulta solta pela casca inteira pode passar a encontrar um elemento do Header. Fica como ponto de atenção para as próximas tarefas.

Arquivos relevantes:
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\shared\components\shell\shell.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\shared\components\shell\shell.html`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\shared\components\shell\shell.spec.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.routes.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.html`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.spec.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\auth\login\login.spec.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-form\ride-offer-form.spec.ts`
