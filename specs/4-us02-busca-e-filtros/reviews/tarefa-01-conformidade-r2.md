# Parecer de Conformidade — Tarefa 1 (rodada 2)

**Veredito:** APROVADO

A Tarefa 1 continua fazendo o que o plano pede, e os 4 itens aceitos na triagem da rodada 1 (1, a, b, c) foram atendidos. Nada do que o usuário vê na US12 e na US01 mudou. Não gravei nenhum arquivo.

Como verifiquei:
- Li o `revisor-conformidade.md`, o spec da US02, o plan.md (a seção "Rotas e casca (ID18)" e a Tarefa 1), o CA7 do spec da US12 e os três arquivos da rodada 1 (código, conformidade e decisões).
- Li o diff inteiro de `git diff 2041fdfb756ed63ab330a9d688c2e5fbfbd0496b`: 9 arquivos de código e os 3 arquivos de revisão da rodada 1, todos no índice.
- Rodei `npm test` pelo PowerShell com `C:` maiúsculo: **18 arquivos de teste e 127 testes passaram, nenhum falhou.**
  - Na rodada 1 eram 129 testes. A diferença de 2 vem só da reorganização entre `shell.spec.ts` e `app.spec.ts` (antes eram 5 na casca e 1 no App; agora são 2 e 2). Nenhuma outra suíte perdeu teste. O `login.spec.ts` e o `ride-offer-form.spec.ts` mudaram só no helper que abre a tela.

## Critérios verificados
| Critério (da spec / do plano / da triagem) | Situação | Onde |
| --- | --- | --- |
| ID18: `Shell` em `shared/components/shell/`, com `<app-header />`, `<main>` com `<router-outlet />` e `<app-footer />` | atendido | `apps/web/src/app/shared/components/shell/shell.ts:7-13`, `shell.html:1-5` |
| ID18: `{ path: '', component: Shell, children: [...] }` com todas as rotas de hoje como filhas, incluindo o redirect `''` → `inicio` com `pathMatch: 'full'` | atendido | `apps/web/src/app/app.routes.ts:6-43`. `authGuard`, `confirmarDescarteGuard` e a ordem `ofertas/nova` antes de `ofertas/:id` foram mantidos |
| ID18: o template do `App` fica só com `<router-outlet />` | atendido | `apps/web/src/app/app.html:1`, `app.ts` (importa só `RouterOutlet`) |
| Teste primeiro: com as rotas reais, `/entrar` e `/inicio` (com sessão) abrem no `<main>` da casca, e a casca é a rota pai. Pela decisão 1, essa prova fica no `app.spec.ts` | atendido | `apps/web/src/app/app.spec.ts:48-64`. Os dois testes conferem `root.firstChild.component === Shell`, o caminho `['', 'entrar']` e `['', 'inicio']`, a sequência `['router-outlet','app-shell']` e a tela em `app-shell > main` |
| Teste da casca: Header, `<main>` com a tela e Footer em volta | atendido | `apps/web/src/app/shared/components/shell/shell.spec.ts:36-44`, com rota local `TelaTeste` |
| Decisão 1: o `shell.spec.ts` não importa `app.routes`, `core/` nem `features/`, e não copia `munte.sessao` | atendido | `shell.spec.ts:1-5` importa só `@angular/*` e `./shell`. No `app.spec.ts:30-34` a sessão vem de um `AuthService` simulado, e não de gravar no `localStorage` |
| Decisão a: o teste de layout confere só as classes de estrutura | atendido | `shell.spec.ts:46-52`: `flex`, `min-h-screen`, `flex-col` no host e `flex-1` no `<main>` |
| Decisão b: o CA7 da US12 provado uma vez só, cada suíte com a sua parte | atendido | `app.spec.ts` prova `router-outlet` → `app-shell` → `main` → tela real. `shell.spec.ts` prova `app-header` / `main` / `app-footer`. Juntos cobrem o CA7 inteiro |
| Decisão c: `provideRouter(routes, withComponentInputBinding())` no `app.spec.ts` | atendido | `app.spec.ts:29` |
| US12 CA7: a tela abre no palco central, entre o cabeçalho e o rodapé | atendido (sem regressão) | Combinação dos dois specs acima. As classes `flex min-h-screen flex-col bg-background text-texto` passaram do host do `App` para o host do `Shell` (`shell.ts:11`), e o `<main class="flex-1 p-4 md:p-8">` ficou igual |
| US12 (Entrar, guard, callback) e US01 (formulário, detalhes) continuam provando o mesmo | atendido | `login.spec.ts:36-43` e `ride-offer-form.spec.ts:83-96, 128-133` usam `By.directive(...)` e uma verificação de existência. `auth.guard.spec.ts`, `auth-callback.spec.ts` e `ride-offer-detail.spec.ts` não mudaram e passam |
| Escopo: só os arquivos previstos, sem comportamento novo | atendido | Os 9 arquivos de código são os da lista da Tarefa 1. Não entrou rota `caronas`, link "Buscar caronas" nem nada das Tarefas 2 a 9 |

## Apontamentos

Nenhum bloqueante.

**Observações (não bloqueiam):**
- O texto da Tarefa 1 no `plan.md:42` ainda diz "`shell.spec.ts` prova, com as rotas reais…". A implementação segue a decisão 1 registrada em `tarefa-01-decisoes-r1.md`, que é o registro válido da triagem. Se quiser que o plano reflita isso na defesa, o ajuste é com você.
- Continua valendo o ponto de atenção da rodada 1: `auth.guard.spec.ts`, `auth-callback.spec.ts` e `ride-offer-detail.spec.ts` usam `harness.routeNativeElement`, que agora devolve a casca inteira. Hoje nenhuma prova fica mais fraca por isso. Quando a Tarefa 2 puser o "Buscar caronas" no Header, vale conferir de novo.

Arquivos relevantes:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\shared\components\shell\shell.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\shared\components\shell\shell.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\shared\components\shell\shell.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.routes.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\auth\login\login.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-form\ride-offer-form.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\reviews\tarefa-01-decisoes-r1.md
