# Parecer de Código — Tarefa 1 (rodada 2)

**Veredito:** APROVADO

Como verifiquei:
- Li `docs/architecture.md` inteiro, a seção "Rotas e casca (ID18)" do `plan.md`, o parecer `tarefa-01-codigo-r1.md` e as decisões em `tarefa-01-decisoes-r1.md`.
- Li o diff inteiro de `git diff 2041fdfb756ed63ab330a9d688c2e5fbfbd0496b`. São 9 arquivos de código e 3 de revisão, todos no índice.
- Rodei `npm test` pelo PowerShell com `C:` maiúsculo: 18 arquivos e **127 testes passaram**, nenhum falhou. Na rodada 1 eram 129. A diferença vem da reorganização que o item b pediu: o `shell.spec.ts` foi de 5 testes para 2 e o `app.spec.ts` de 1 para 2.
- `npm run lint` (`eslint .`) passou sem erros.
- Rodei `npx prettier --check` só para conferir os arquivos alterados. Ele não grava nada.
- Não alterei nenhum arquivo.

## Os itens aceitos na rodada 1
| # | Situação | Evidência |
| --- | --- | --- |
| 1 (`shared/` dependia de `core/` e `features/`) | atendido | `shell.spec.ts` agora só importa `@angular/core`, `@angular/router`, `@angular/router/testing` e `./shell`. Ele não importa mais `app.routes`. A cópia de `munte.sessao` saiu, e nenhum texto ou seletor de `features/` aparece no teste. A rota é local: `{ path: '', component: Shell, children: [{ path: 'x', component: TelaTeste }] }` (linha 19), como no precedente do `header.spec.ts`. A prova com as rotas reais foi para `app.spec.ts`, na raiz do app, onde importar `core/` e `shared/` é permitido. Ali a sessão vem de um `AuthService` falso (`useValue: { sessao, autenticado }`, linhas 31-34), como já se faz em `auth.guard.spec.ts`, e não do `localStorage`. Assim a migração da #25 não quebra esse teste. |
| a (teste de layout preso às classes de estilo) | atendido | `shell.spec.ts:46-52` confere só `flex`, `min-h-screen` e `flex-col` no host e `flex-1` no `<main>`, com `arrayContaining` e `toContain`. Ele não exige mais `p-4`, `md:p-8`, `bg-background` nem `text-texto`. |
| b (CA7 provado duas vezes) | atendido | Cada suíte prova uma parte. `shell.spec.ts:36-44` confere o interior da casca: `app-header`, `main` com a tela e `app-footer`. `app.spec.ts:49-64` confere o resto: o `App` tem `router-outlet` e `app-shell`, a primeira rota filha é o `Shell` e o caminho ativo é `['', 'entrar']` ou `['', 'inicio']`, com a tela dentro de `app-shell > main`. |
| c (`withComponentInputBinding()` faltando no `app.spec.ts`) | atendido | `app.spec.ts:30` usa `provideRouter(routes, withComponentInputBinding())`, como o `app.config.ts`. |

O código de produção é o mesmo da rodada 1, que já tinha sido aprovado:
- `shell.ts` importa só `RouterOutlet`, `Header` e `Footer`, e não importa nada de `core/`.
- `app.ts` e `app.html` ficaram só com `<router-outlet />`.
- `app.routes.ts` mantém o redirect e a ordem de `ofertas/nova` antes de `ofertas/:id`, e os guards continuam nas rotas filhas.
- As classes do host passaram do `App` para o `Shell`.

## Apontamentos (bloqueiam)
Nenhum.

## Sugestões (não bloqueiam)
- **Formatação do Prettier.** O `npx prettier --check` acusa diferença de formatação em `apps/web/src/app/shared/components/shell/shell.spec.ts:19`. A linha tem 105 colunas e o `printWidth` do `.prettierrc` é 100:
  `        provideRouter([{ path: '', component: Shell, children: [{ path: 'x', component: TelaTeste }] }]),`
  Os outros arquivos alterados estão formatados. Prejuízo: o próximo `prettier --write` nesse arquivo vai gerar uma mudança que não tem a ver com a tarefa. O ESLint não pega isso.
- **Helper repetido.** O `filhosDe` está igual em `app.spec.ts:11-13` e `shell.spec.ts:31-33`. Tem uma linha só e fica em suítes de camadas diferentes, então não vale criar um utilitário compartilhado para isso. Fica só registrado.

## Observações fora do escopo deste diff
- **`core/` dependendo de `shared/` pelas rotas** (repete a observação da rodada 1, ainda sem Issue). `apps/web/src/app/core/guards/auth.guard.spec.ts:12` importa `../../app.routes`. Como o `app.routes.ts` agora importa `shared/components/shell/shell`, essa suíte de `core/` passa a depender de `shared/` sem passar por outro arquivo. A seção 4 diz "core/* → NÃO importa ... shared/*". Pode virar uma Issue de manutenção, junto com uma regra no `architecture.md` dizendo onde podem ficar os testes que usam as rotas reais. A mesma pergunta vale para as suítes de `features/` que importam a raiz.
- **Suítes que ainda leem o `routeNativeElement`.** `auth.guard.spec.ts`, `auth-callback.spec.ts` e `ride-offer-detail.spec.ts` fazem consultas que agora pegam a casca inteira, Header incluído. Hoje nenhuma prova passa por engano por causa disso: conferi `auth-callback.spec.ts:69-72`, que busca o link pelo texto "Solicitar novo link". O risco volta quando a Tarefa 2 puser "Buscar caronas" no Header.
- **Script `format` ausente.** A seção 3 do `architecture.md` e o `package.json` da raiz (linha 18) chamam `npm run format --prefix apps/web`. Só que `apps/web/package.json` não tem o script `format`, então o comando declarado falha. Vale uma Issue de manutenção.
- **Exemplo do ID18.** O ID18 do `architecture.md` ainda mostra o exemplo com `loadChildren`. O plano já prevê atualizar isso no fechamento.

Arquivos relevantes:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\shared\components\shell\shell.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\shared\components\shell\shell.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\shared\components\shell\shell.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.routes.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\guards\auth.guard.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\package.json
