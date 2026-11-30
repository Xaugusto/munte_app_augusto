# Parecer de Conformidade — Tarefa 4

**Veredito:** APROVADO

_Execução: `npm run test:ci` em `apps/web` → 25 arquivos, 204 testes passando. `npm run build` não pôde ser executado (fora da allowlist de shell desta revisão); o `ng test` compilou a aplicação e os chunks lazy (incluindo `auth-callback`) sem erro._

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA1 — primeiro acesso estabelece sessão e exibe Início | atendido | `core/services/auth.service.ts:110-125` (`confirmarAcesso` publica a sessão via `getSession`); `features/auth/auth-callback/auth-callback.ts:27-32` (navega para `/inicio`); provas em `core/services/auth.service.spec.ts:243-254` e `features/auth/auth-callback/auth-callback.spec.ts:56-67` |
| CA2 — novo acesso reutiliza a mesma conta, sem criar outra | atendido (verificação manual prevista, fora da suíte) | `core/services/auth.service.ts:72-76` usa `signInWithOtp` sem sobrescrever `shouldCreateUser`; `core/services/auth.service.spec.ts:97-110` confirma o mesmo e-mail normalizado nas duas chamadas; a checagem de usuário único no painel é explicitamente manual em `plan.md:43` |
| CA3 — recarregar mantém conectado com a mesma conta | atendido no serviço (fiação no guard está na Tarefa 5) | `core/services/auth.service.ts:91-108` (`restaurarSessao` usa `getSession` + `onAuthStateChange` e publica `sessao`/`autenticado`/`accessToken`); provas em `core/services/auth.service.spec.ts:182-228`; a chamada no carregamento da rota é prevista em `plan.md:47-49` |
| CA6 — falha de comunicação mostra a mensagem e permite tentar novamente | atendido | `core/services/auth.service.ts:119-121` (`FalhaAoConcluirAcessoError`); `features/auth/auth-callback/auth-callback.html:15-28` (mensagem + botão); provas em `core/services/auth.service.spec.ts:256-271` e `features/auth/auth-callback/auth-callback.spec.ts:69-101` |
| CA9 — e-mail fora do domínio / link inválido ou expirado bloqueia e permite pedir novo link | atendido | `core/services/auth.service.ts:138-155` e `:171-174` (domínio exato + erro de URL); `features/auth/auth-callback/auth-callback.html:3-13` (mensagem + "Solicitar novo link" para `/entrar`); provas em `core/services/auth.service.spec.ts:112-123, 273-295` e `features/auth/auth-callback/auth-callback.spec.ts:103-123` |

## Apontamentos

_(nenhum apontamento bloqueante)_

Notas não bloqueantes, para registro: (1) o caminho de parâmetros de erro da URL em `auth.service.ts:149-155` não tem teste dedicado, mas o desfecho de bloqueio do CA9 está provado pelo caso "sem sessão → `LinkInvalidoError`"; (2) `features/inicio/*` e `app.routes.ts` não aparecem no diff porque o comportamento exigido (e-mail da sessão na Início, rota de callback pública e `/inicio` com guard) já estava presente e verde antes desta tarefa; (3) `restaurarSessao` ainda não é chamado em produção — a ligação ao carregamento/guard é o objeto declarado da Tarefa 5.
