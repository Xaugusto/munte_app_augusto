# Parecer de Conformidade — Tarefa 8 (rodada 2)

**Veredito:** APROVADO

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA2 — reutilizar a mesma conta no retorno pelo link, sem criar outra | atendido | `auth.service.spec.ts:111-124` prova que o mesmo e-mail normalizado vai ao `signInWithOtp` nas duas vezes; `apps/api/db.json:1-19` não tem mais `magicLinks`; `auth.service.ts` sem `CHAVE_DA_SESSAO`/`lerSessao`. A unicidade da conta segue sendo do `shouldCreateUser` do Supabase (verificação manual da Tarefa 4). |
| CA3 — recarregar e permanecer conectado com a mesma conta | atendido | `auth.service.spec.ts:196-242` (`getSession`/`onAuthStateChange` publicam `sessao`, `autenticado`, `accessToken`); `auth.guard.spec.ts:58-88` prova que o guard espera a restauração antes de decidir; a remoção de `munte.sessao` confirma que a fonte é só o supabase-js. |
| CA8 — pediu o link, fechou a tela; rota protegida continua bloqueada e leva a `/entrar` | atendido | `auth.guard.spec.ts:121-132` (`CA5/CA8`: `inicio`, `ofertas/nova`, `caronas`, `ofertas/:id` sem sessão → `/entrar`); `auth.service.spec.ts:402-421` prova que `restaurarSessao()` não recupera de `munte.sessao`; `db.json` sem `magicLinks` elimina o caminho de sessão simulada. |

## Apontamentos
Nenhum. O apontamento bloqueante da rodada 1 está efetivamente sanado:
- Ausência de leitura/escrita de `munte.sessao`: `auth.service.spec.ts:402-421` instala `vi.spyOn(Storage.prototype, 'getItem'/'setItem')` **antes** de injetar o service (linha 408-409, cobre releitura no construtor) e exercita todas as entradas públicas (`restaurarSessao`, `solicitarLink`, `confirmarAcesso`, `sair`), asserting que a chave não aparece em `getItem`/`setItem`. Prova comportamental real.
- Ausência de POST/PATCH em `/magicLinks`: `auth.service.spec.ts:423-438` usa `HttpTestingController.match()` filtrando `req.url.includes('/magicLinks')` e `POST|PATCH`, exige `[]` e `http.verify()`. Uma reintrodução de escrita via `HttpClient` falharia.

## Observações de escopo
- As únicas ocorrências restantes de `magicLinks`/`munte.sessao`/`'E-mail simulado'` estão em specs como asserções de ausência (`login.spec.ts:63`; `auth.service.spec.ts:391-442`), o que é esperado e correto. `TODO #25` não existe em lugar nenhum; `api.config.ts:1` e `ride-offer.service.ts:19-21` agora trazem `// TODO #47`. `db.json` e `login.html` limpos.
- `ride-offer.service.spec.ts:203-210` prova `driverId` vindo de `sessao().email` da sessão, e `ride-offer.service.ts:21` usa `this.authService.sessao()!.email`; o comentário migrou para `// TODO #47`.
- Todos os arquivos do diff (`db.json`, `api.config.ts`, `auth.service.ts` + spec, `ride-offer.service.ts` + spec, e os 3 pareceres da rodada 1) estão previstos no plano; sem escopo inflado. `login.html` não aparece porque já estava limpo desde a Tarefa 3.
- `npm run test:ci` verde: 26 arquivos, 222 testes. O `npm run build` não foi executado porque o despacho/permissões liberam apenas comandos de teste.
- Os dois novos testes (spies de storage e `HttpTestingController`) passariam também antes da remoção e funcionam como guardas de regressão; o RED da tarefa vem do teste de ausência de `lerSessao` (`auth.service.spec.ts:440-443`) e da busca em `db.json`/`TODO #25`. Isso está coberto pelo plano e não prejudica a prova exigida.
- `docs/architecture.md` (glossário/ER/§8) ainda descreve `MagicLink`/`magicLinks` e `munte.sessao` como provisórios; não está na lista de arquivos desta tarefa e fica como pendência de fechamento da Issue, não como bloqueio desta tarefa.
