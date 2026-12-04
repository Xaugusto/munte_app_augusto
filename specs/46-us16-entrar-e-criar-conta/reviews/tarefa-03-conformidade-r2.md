# Parecer de conformidade — Tarefa 3, rodada 2

## Veredito
**APROVADO**

## Evidências por critério
| Critério | Evidência (arquivo:linha ou comando) | Situação |
| --- | --- | --- |
| TDD e cobertura CA9 e CA10 | `git diff 953d68994f0b54d1e5dbe6cba691dde2c585f401`: antes `solicitarLink` devolvia `/auth/callback?token=...` e o template exibia o quadro; `plan.md:37` declara a falha prévia. Cobertura atual: `auth.service.spec.ts:78-88` (retorno `undefined` e `emailRedirectTo`), `:105-116` (domínios rejeitados), `:118-160` (429 e falha de rede, retornada e rejeitada); `login.spec.ts:122-136` (sucesso), `:153-173` (CA9), `:175-189` (excesso), `:231-271` (rede e "Tentar novamente"). `npm run test:ci`: 25 arquivos e 198 testes passaram. | Atendido |
| `Observable<void>` sem token na URL | `auth.service.ts:45` assina `Observable<void>`; `:70-76` não devolve valor; `auth.service.spec.ts:79-87` confirma `undefined`. `auth.service.ts:57,63` monta somente `${window.location.origin}/auth/callback`, sem `?token=`; `login.spec.ts:67-69,133,185,287` verifica a ausência de link com token. | Atendido |
| `confirmarLink` e shim intactos | `auth.service.ts:38` (`tokenEfemo`), `:56-58` (geração e guarda), `:79-83` (consumo único); consumidor preservado em `auth-callback.ts:19`. `auth.service.spec.ts:181-202` prova que o token não é o e-mail, vale uma vez, bloqueia o acesso e permite novo pedido. O gerador segue em `auth.service.ts:56` e os spies em `auth.service.spec.ts:70,172`; apenas a contagem foi removida. | Atendido |
| Remoção do quadro, do link e do TODO #25 de `login.html` | `git diff 953d68994f0b54d1e5dbe6cba691dde2c585f401 -- apps/web/src/app/features/auth/login/login.html` remove o `<section>` "E-mail simulado", o `<a [href]="link">` e o comentário `TODO #25`; `login.html:1-61` não contém nenhum dos três. Ausências asseridas em `login.spec.ts:61-65,117-119,132-133`. | Atendido |
| Mensagens exatas | `login.html:26` = CA9 (`spec.md:30`); `login.html:38` e `auth.service.ts:23` = falha de rede do CA10 (`spec.md:32`); `login.html:32` e `auth.service.ts:30` = excesso (`spec.md:33`); `login.html:51` = "Tentar novamente"; `login.html:58` = "Enviamos um link de confirmação para <e-mail>. Abra o e-mail para entrar." (`plan.md:37`). Asserções textuais em `login.spec.ts:129-130,162,182,212-213,237,243,266-267` e `auth.service.spec.ts:126,135,147-159`. | Atendido |
| Domínio exato | `auth.service.ts:5` define `@alunos.utfpr.edu.br`; `:46` normaliza; `:98-101` compara por igualdade exata com `lastIndexOf('@')` e `slice`. `auth.service.spec.ts:105-116` rejeita `gmail.com`, `@utfpr.edu.br` e `@alunos.utfpr.edu.br.x.com` sem chamar o client; `login.spec.ts:153-173` cobre dois e-mails fora do domínio na tela. | Atendido |
| Sem HTTP próprio | `auth.service.ts:1-3,37` não importa `HttpClient` e injeta somente `SUPABASE_CLIENT`; `:60-64` chama apenas `signInWithOtp`. `auth.service.spec.ts:1-10,37-41` não tem `provideHttpClient` nem `HttpTestingController`; o diff remove ambos e o helper em `:49-51` não usa `expectNone`. | Atendido |
| Escopo e comentários | `git status --short` e `git diff --stat 953d68994f0b54d1e5dbe6cba691dde2c585f401`: exatamente os 5 arquivos previstos em `plan.md:38`, mais os 3 artefatos de revisão da rodada 1 exigidos por `utf-rules.md:45-47`. Nenhuma linha de comentário adicionada no diff de código; os TODOs `#25`, `#48` e `#49` em `auth.service.ts:40,47,59` são pré-existentes, e o `TODO #25` de `login.html` foi removido. | Atendido |
| Rodada 2: asserção aceita removida e sugestões não promovidas preservadas | `git diff 953d68994f0b54d1e5dbe6cba691dde2c585f401` remove `expect(crypto.randomUUID).toHaveBeenCalledTimes(1)` nas duas ocorrências do base (`auth.service.spec.ts:88` e `:193`), conforme `tarefa-03-decisoes-r1.md:5`. No arquivo atual, `auth.service.spec.ts:70,172` mantêm só o `vi.spyOn(...).mockReturnValue(TOKEN)` e `:191,201` contam apenas `signInWithOtp`, sem acoplar os testes ao gerador interno. Não promovidas: centralização de mensagens (`auth.service.ts:23,30`; `login.html:32,38`), normalização da confirmação (`login.ts:37-39`) e `HttpErrorResponse` no teste genérico (`login.spec.ts:1,274`) permanecem como na rodada 1. Cobertura preservada em `auth.service.spec.ts:181-202` e nos 198 testes verdes. | Atendido |
| Fecha verde | `npm run test:ci` em `apps/web`: 25 arquivos e 198 testes passaram, com "Application bundle generation complete". `npm run build` no mesmo workdir foi negado pela política de permissões do harness, sem resultado observado; limitação registrada conforme o despacho. | Parcialmente verificado (limitação de execução) |

## Apontamentos bloqueantes
1. Nenhum.

## Sugestões
- Nenhuma.
