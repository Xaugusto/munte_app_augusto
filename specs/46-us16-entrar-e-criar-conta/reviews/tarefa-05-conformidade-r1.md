# Parecer de Conformidade — Tarefa 5

**Veredito:** APROVADO

## Critérios verificados

| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA3 — conectado, ao recarregar permanece conectado (guard aguarda a restauração antes de decidir) | atendido | `core/guards/auth.guard.ts:5-11`; `core/guards/auth.guard.spec.ts:58-81` (prova que `restaurarSessao()` é chamado e o guard **não decide** antes de a promise resolver) |
| CA3 — permanece com a mesma conta (e-mail da sessão restaurada) | atendido | `core/guards/auth.guard.spec.ts:100-110` (navega `/` com sessão e verifica "Você entrou como fulano@alunos.utfpr.edu.br") |
| CA5 — sem sessão, rota protegida leva a `/entrar` (guard devolve `UrlTree`) | atendido | `core/guards/auth.guard.spec.ts:90-98`; `auth.guard.ts:11` |
| CA5 — `inicio`, `ofertas/nova`, `caronas` e `ofertas/:id` exigem conta; `/entrar` é público | atendido | `app.routes.ts:14-48` (guard em `inicio`/`ofertas/nova`/`caronas`/`ofertas/:id`; `entrar` e `auth/callback` sem guard); `auth.guard.spec.ts:112-132` (harness real: `/entrar` pública e as 4 rotas redirecionam para `/entrar`) |
| CA8 — pediu link, fechou a tela sem abrir o e-mail → rota protegida continua bloqueada e leva a `/entrar` | atendido | `core/guards/auth.guard.spec.ts:121-132` (sem sessão — estado que a spec descreve como "não há sessão até o clique no link", spec.md:48 — as 4 rotas redirecionam; `restaurarSessao()` chamado 1x) |

Confirmação de execução: `npm run test:ci` em `apps/web` → **25 arquivos / 209 testes, todos verdes**.

> Nota de execução: não rodei `npm run build` porque o comando não está na lista liberada para este agente (apenas `git diff/log/status`, `ls`, `cat`, `npm run test*`, `npx vitest/jest`). O passo de teste compilou todo o source (incluindo `auth.guard.ts`) sem erros. Fica como verificação pendente, não como apontamento — nenhum CA depende do build.

## Apontamentos

_Nenhum apontamento._

Observações de escopo (não bloqueantes): as alterações em `app.spec.ts`, `auth-callback.spec.ts`, `ride-offer-form.spec.ts`, `ride-search.spec.ts` e `ride-offer-detail.spec.ts` apenas fornecem `AuthService` falso/`restaurarSessao` aos harnesses que já montavam as rotas reais — são consequência necessária da mudança do guard, não escopo inflado. O único acréscimo de proteção em rota é `ofertas/:id` (`app.routes.ts:47`), exatamente o que o texto da tarefa declara como falha inicial ("`ofertas/:id` é pública").
