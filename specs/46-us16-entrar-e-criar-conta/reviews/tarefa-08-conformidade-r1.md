# Parecer de Conformidade — Tarefa 8

**Veredito:** APONTAMENTOS

## Critérios verificados

| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA2 — reutilizar a mesma conta no retorno pelo link, sem criar outra | atendido | `auth.service.spec.ts:99-112` prova que o mesmo e-mail normalizado é enviado ao `signInWithOtp` nas duas vezes; `apps/api/db.json:1-19` não tem mais `magicLinks`; o diff remove `CHAVE_DA_SESSAO` e `lerSessao` de `auth.service.ts`. A unicidade da conta em si depende do `shouldCreateUser` do Supabase e da verificação manual prevista na Tarefa 4. |
| CA3 — recarregar e permanecer conectado com a mesma conta | atendido | `auth.service.spec.ts:184-230` (`getSession`/`onAuthStateChange` publicam `sessao`, `autenticado` e `accessToken`); `auth.guard.spec.ts:58-88,100-110` prova que o guard espera a restauração antes de decidir. |
| CA8 — pediu o link, fechou a tela; rota protegida continua bloqueada e leva a `/entrar` | atendido | `auth.guard.spec.ts:121-132` (`CA5/CA8`: rotas protegidas sem sessão → `/entrar`); `auth.service.spec.ts:385-395` prova que `restaurarSessao()` não restaura sessão a partir de `munte.sessao`; `db.json` sem `magicLinks` elimina o caminho de sessão simulada. |

## Apontamentos

1. **A spec não prova a ausência de escrita em `munte.sessao` nem a ausência de POST/PATCH em `/magicLinks`** — `apps/web/src/app/core/services/auth.service.spec.ts:385-399` *(bloqueante)*
   Critério violado: `specs/46-us16-entrar-e-criar-conta/plan.md:67` — a Tarefa 8 exige que `auth.service.spec.ts` atualizado prove "que não há leitura/escrita de `munte.sessao` nem POST/PATCH em `/magicLinks`".
   Evidência: o teste `:385-395` grava `munte.sessao` e chama `restaurarSessao()`, mas só confere os signals; não espiona `Storage.prototype.setItem`/`getItem` nem verifica que a chave permaneceu intocada. O teste `:397-399` só confere que o método privado `lerSessao` não existe. Nenhum teste usa `HttpTestingController` ou verifica que `solicitarLink`/`restaurarSessao` não disparam requisição a `/magicLinks`. Uma implementação que escrevesse em `munte.sessao` ou fizesse POST/PATCH a `/magicLinks` continuaria passando nesses dois testes. A remoção de fato está feita — `grep` em `apps/web/src` só encontra as strings nos próprios testes, e `auth.service.ts` não importa `HttpClient` —, mas a prova exigida pelo plano não está no spec.

## Observações de escopo

- O diff contra `ca05509` altera 6 arquivos: `apps/api/db.json`, `core/config/api.config.ts`, `core/services/auth.service.ts` + spec, `core/services/ride-offer.service.ts` + spec. `features/auth/login/login.html` não aparece no diff porque o quadro "E-mail simulado" e o link já foram removidos na Tarefa 3; o arquivo atual (`login.html:1-61`) está limpo. Todos os arquivos alterados estão previstos no plano; não há escopo inflado.
- `ride-offer.service.spec.ts:190,203-220` já provava `driverId` a partir de `authService.sessao()`; a mudança no diff é só o nome do teste. `ride-offer.service.ts:19-21` agora aponta `// TODO #47`.
- `npm run test:ci` passou: 26 arquivos, 221 testes. O `npm run build` não foi executado porque o despacho liberou apenas o comando de teste.
- O teste `auth.service.spec.ts:385-395` passaria também antes da remoção, porque `restaurarSessao()` já não lia `munte.sessao` e o helper `lerSessao` era código sem chamador. O RED desta tarefa vem do teste `:397-399` e da busca por `db.json`/`TODO #25`, não desse teste de restauração.
