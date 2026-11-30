NÃO APROVADO

# Parecer de Conformidade — Tarefa 2

**Veredito:** NÃO APROVADO (APONTAMENTOS)

## Execução e evidência de comando

- `git diff 1e1348ddcac089f181a9602e24b261e0fdb45dd7`: lido integralmente; altera 3 arquivos.
- `npm run test:ci` em `apps/web`: **falhou** — `Test Files 1 failed | 24 passed (25)`, `Tests 1 failed | 196 passed (197)`.
- `npm run build` e `npm run lint`: **não pude executar** — o harness negou esses comandos; rodei `npm run test:ci` isoladamente, conforme instruído.

## Critérios verificados

| Critério (da spec/plano/tarefa) | Situação | Onde |
| --- | --- | --- |
| CA2 — pedidos repetidos com o mesmo e-mail usam o mesmo identificador no client | atendido | `auth.service.ts:45-78`; `auth.service.spec.ts:115-128` |
| CA2 — conferência de usuário único no Supabase | fora desta tarefa | `plan.md:43` prevê verificação manual na Tarefa 4 |
| CA9 — e-mails fora de `@alunos.utfpr.edu.br` rejeitados sem chamar o client | atendido | `auth.service.ts:47-50,99-102`; `auth.service.spec.ts:130-142` |
| CA9 — token da query não é o e-mail e é aceito uma única vez | atendido | `auth.service.ts:56-84`; `auth.service.spec.ts:210-231` |
| CA9 — validade de 1 hora do link | fora desta tarefa | `spec.md:31` atribui ao Supabase |
| CA10 — `signInWithOtp` com `emailRedirectTo` originado de `window.location.origin` | atendido | `auth.service.ts:60-64`; `auth.service.spec.ts:103-113` |
| CA10 — 429 e falha de rede com as mensagens fixas em português | atendido | `auth.service.ts:21-33,91-96`; `auth.service.spec.ts:144-188` |
| Shims legados: `Observable<string>`, `confirmarLink`, token efêmero, sem `/magicLinks` e sem sessão paralela | atendido | `auth.service.ts:45-84`; `auth.service.spec.ts:210-222` |
| Injeção: token sem `providedIn: 'root'`, provider único em `app.config.ts`, uso direto no service | atendido | `supabase-client.ts:6,12-16`; `app.config.ts:13`; `auth.service.ts:37`; `auth.service.spec.ts:235-240` |
| Comentários `// TODO #48` e `// TODO #49` | atendido | `auth.service.ts:47,59` |
| Fecha verde da Tarefa 2 | **não atendido** | `supabase-client.spec.ts:11,23`; saída do `npm run test:ci` |

## Apontamentos bloqueantes

1. **O “Fecha verde” da tarefa não foi atendido: `npm run test:ci` ficou vermelho.** — `apps/web/src/app/core/services/supabase-client.spec.ts:11,23`  
   Critério violado: Tarefa 2 — “Fecha verde: `npm run test:ci`, `npm run build` e `npm run lint` em `apps/web`”.  
   Evidência do diff:
   ```diff
   - const createClient = vi.hoisted(() =>
   -   vi.fn((_url: string, _chave: string) => ({ cliente: 'mockado' })),
   - );
   + const createClient = vi.hoisted(() => vi.fn(() => ({ cliente: 'mockado' })));
   ```
   Evidência do teste:
   ```text
   FAIL src/app/core/services/supabase-client.spec.ts
     > supabase-client > o factory lê environment.supabase.url e environment.supabase.publishableKey
   AssertionError: expected "vi.fn()" to be called 1 times, but got 0 times
     ❯ src/app/core/services/supabase-client.spec.ts:23:26

   Test Files  1 failed | 24 passed (25)
   Tests       1 failed | 196 passed (197)
   ```
   O escopo permitia tocar esse spec somente para corrigir os parâmetros não usados exigidos pelo lint; a alteração efetivada no diff deixou o teste do factory falhando. `npm run build` e `npm run lint` não puderam ser executados por negação do harness, mas o `test:ci` já impede o verde.

## Sugestões (não bloqueantes)

1. `auth.service.ts:37` usa `inject(SUPABASE_CLIENT, { optional: true })`, enquanto o plano escreve literalmente `inject(SUPABASE_CLIENT)`. Não reprovo isoladamente porque continua sendo injeção direta como campo, sem `Injector` nem `runInInjectionContext`; porém o ramo “sem provider → `FalhaDeRedeError`” em `auth.service.ts:52-54` é comportamento extra em relação ao texto da tarefa.
2. `auth.service.ts:80-83` zera `tokenEfemo` mesmo quando o token informado é inválido; o plano diz “invalidando-o após o uso”. Nenhum critério desta tarefa cobre tentativa inválida anterior à válida, mas esse detalhe pode ser conferido quando o callback real for implementado na Tarefa 4.
