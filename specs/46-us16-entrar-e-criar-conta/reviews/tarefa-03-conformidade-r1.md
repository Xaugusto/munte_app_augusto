# Parecer de conformidade — Tarefa 3, rodada 1

## Veredito
**APROVADO**

## Evidências por critério
| Critério | Evidência (arquivo:linha ou comando) | Situação |
| --- | --- | --- |
| 1. TDD e cobertura | `git diff 953d68994f0b54d1e5dbe6cba691dde2c585f401`: antes `solicitarLink` devolvia `/auth/callback?token=...` e o template exibia o quadro; as asserções novas (`resultado undefined`, `[role="status"]`, `MuitosPedidosError`) exigem comportamento ausente no base, e `plan.md:37` declara a falha prévia. `npm run test:ci`: 25 arquivos e 198 testes passaram. Sucesso sem valor: `auth.service.spec.ts:78-89`; dois e-mails fora do domínio: `login.spec.ts:153-173` e `auth.service.spec.ts:106-117`; `MuitosPedidosError`: `login.spec.ts:110-112,175-189` e `auth.service.spec.ts:119-137`; `FalhaDeRedeError` com repetição e e-mail mantido: `login.spec.ts:231-271`; erro genérico no `ErrorHandler`: `login.spec.ts:273-290`; alternância de estados: `login.spec.ts:202-229` e `login.ts:32-35`. | Atendido |
| 2. `solicitarLink` como `Observable<void>` e `signInWithOtp` | `auth.service.ts:45` assina `Observable<void>`; `auth.service.ts:70-76` não devolve valor; `auth.service.spec.ts:87` confirma `undefined`. Normalização em `auth.service.ts:46,62` e `emailRedirectTo` em `auth.service.ts:57,63`; contrato conferido em `auth.service.spec.ts:83-86`. | Atendido |
| 3. `confirmarLink` e shim intactos para a Tarefa 4 | `auth.service.ts:38,56-58,79-83` mantêm geração, guarda e consumo único do token efêmero; `auth.service.spec.ts:164-204` prova validade única e nova solicitação após token inválido; consumidor do callback preservado em `auth-callback.ts:19`. | Atendido |
| 4. Remoção do quadro/link e frase exata | `git diff 953d... -- apps/web/src/app/features/auth/login/login.html` remove o bloco "E-mail simulado", o `<a [href]="link">` e o `// TODO #25`; `login.html:56-60` mostra "Enviamos um link de confirmação para {{ email }}. Abra o e-mail para entrar.", com o valor digitado vindo de `login.ts:37-39`; ausências asseridas em `login.spec.ts:122-136`. | Atendido |
| 5. Mensagens, domínio, HTTP e token na URL | `login.html:26` (CA9), `login.html:38` (CA10), `login.html:32` (excesso); igualdade exata em `auth.service.ts:98-101`, com `alunos.utfpr.edu.br.x.com` rejeitado em `auth.service.spec.ts:109`; nenhum `HttpClient` em `auth.service.ts:1-3,37` e nenhum `HttpTestingController` em `auth.service.spec.ts:1-10,37-41`; `auth.service.ts:57,63` não anexa `?token=`, e `login.spec.ts:68,133,185` verifica ausência de link com token. | Atendido |
| 6. Escopo e comentários | `git diff --stat 953d...`: exatamente 5 arquivos, os previstos; `git status --short`: mesmos 5 arquivos, nenhum untracked. Nenhum comentário adicionado no diff; os TODOs em `auth.service.ts:40,47,59` são pré-existentes. | Atendido |
| 7. Fecha verde | `npm run test:ci` (workdir `apps/web`): 25 arquivos/198 testes passaram, com "Application bundle generation complete". `npm run build` (mesmo workdir) foi negado pelo harness; nenhum relatório do implementador foi localizado na pasta da issue nem em `**/*relatorio*` ou `**/*implement*`. | Parcialmente verificado (limitação de execução) |

## Apontamentos bloqueantes
1. Nenhum.

## Sugestões
- Registrar no fluxo que `npm run build` não pôde ser executado neste harness e que nenhum relatório do implementador foi localizado, para que a evidência de "fecha verde" seja completada pelo Engenheiro; a suíte `test:ci` passou integralmente e a compilação dos specs ocorreu sem erros.
