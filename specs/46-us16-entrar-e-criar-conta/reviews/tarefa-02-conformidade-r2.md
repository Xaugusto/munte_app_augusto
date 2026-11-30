APROVADO

# Parecer de Conformidade — Tarefa 2 (rodada 2 após triagem)

**Veredito:** APROVADO

## Execução e evidência

- `git diff 1e1348ddcac089f181a9602e24b261e0fdb45dd7`: lido integralmente. O diff contém os 3 arquivos de implementação/spec da tarefa e os 3 artefatos de revisão da rodada 1 exigidos por `.agents/rules/utf-rules.md` §7.
- `npm run test:ci` em `apps/web`: **verde** — `Test Files 25 passed (25)`, `Tests 197 passed (197)`.
- Não pude executar **`npm run build`** nem **`npm run lint`**: o harness negou o comando combinado e só autoriza `npm run test*` / `npx vitest*` / git de leitura. Rodei `npm run test:ci` isoladamente, conforme instruído.

## Critérios verificados

| Critério (spec/plano/tarefa) | Situação | Onde |
| --- | --- | --- |
| CA2 — repetir o mesmo e-mail envia o mesmo e-mail normalizado ao client | atendido | `auth.service.ts:38-45`; `auth.service.spec.ts:115-128` |
| CA2 — conferência de usuário único no Supabase | fora desta tarefa | `plan.md:43` prevê verificação manual na Tarefa 4 |
| CA9 — `gmail.com` e `@utfpr.edu.br` rejeitados sem chamar o client | atendido | `auth.service.ts:47-50,99-102`; `auth.service.spec.ts:130-142` |
| CA9 — token da query não é o e-mail e vale uma única vez | atendido | `auth.service.ts:56-84`; `auth.service.spec.ts:210-231` |
| CA10 — `signInWithOtp` com `emailRedirectTo` a partir de `window.location.origin` | atendido | `auth.service.ts:60-64`; `auth.service.spec.ts:103-113` |
| CA10 — 429 e falha de rede com as mensagens fixas em português | atendido | `auth.service.ts:21-33,91-96`; `auth.service.spec.ts:144-188` |
| Shims: `Observable<string>`, `confirmarLink`, token efêmero, sem `/magicLinks` e sem sessão paralela | atendido | `auth.service.ts:45-84`; `auth.service.spec.ts:210-222` |
| Injeção: token sem `providedIn: 'root'`, provider único em `app.config.ts`, `inject()` direto no service | atendido | `supabase-client.ts:6-16`; `app.config.ts:13`; `auth.service.ts:37`; `auth.service.spec.ts:235-240` |
| `// TODO #48` no envio e `// TODO #49` na validação | atendido | `auth.service.ts:47,59` |
| Apontamento aceito na rodada 1 — `test:ci` vermelho em `supabase-client.spec.ts:11,23` | **corrigido** | `supabase-client.spec.ts:7-9,19-20,24-28`; saída do teste acima |
| Fecha verde: `npm run test:ci`, `npm run build`, `npm run lint` | `test:ci` atendido; `build`/`lint` não executados por negação do harness | — |

## Apontamentos bloqueantes

Nenhum.

Evidência do diff para o único apontamento aceito (`tarefa-02-decisoes-r1.md:5`):

```diff
@@ -2,14 +2,10 @@
- const createClient = vi.hoisted(() =>
-   vi.fn((_url: string, _chave: string) => ({ cliente: 'mockado' })),
- );
+ const createClient = vi.hoisted(() =>
+   vi.fn((url: string, chave: string) => ({ cliente: 'mockado', url, chave })),
+ );
...
+    vi.resetModules();
+    const { criarSupabaseClient } = await import('./supabase-client');
+
     criarSupabaseClient();
 
     expect(createClient).toHaveBeenCalledTimes(1);
+    expect(createClient).toHaveBeenCalledWith(
+      environment.supabase.url,
+      environment.supabase.publishableKey,
+    );
```

A alteração em `supabase-client.spec.ts` fica dentro da exceção autorizada pelo orquestrador: corrigir os parâmetros não usados do mock e o limite de mock exigido pelo `Fecha verde`. Nenhum outro arquivo de produção/spec foi tocado além dos previstos. A falha `expected "vi.fn()" to be called 1 times, but got 0 times` não se reproduz: os 197 testes passaram.

## Sugestões (não bloqueantes)

1. `auth.service.ts:37,52-54` — `inject(SUPABASE_CLIENT, { optional: true })` com fallback para `FalhaDeRedeError` difere do texto literal `inject(SUPABASE_CLIENT)`. Já avaliada como não bloqueante na rodada 1; mantida como sugestão de rastreabilidade.
2. `auth.service.ts:80-83` — `tokenEfemo` é zerado também quando o token informado é inválido. A rodada 1 registrou o mesmo ponto como sugestão; o critério “aceito apenas uma vez” está coberto, mas o comportamento com token inválido prévio pode ser conferido na Tarefa 4.
3. `auth.service.spec.ts:115-128` — o teste de CA2 prova a repetição do mesmo e-mail normalizado, não a identidade do usuário no Supabase; o plano já reserva essa conferência manual para a Tarefa 4 (`plan.md:43`). Vale manter o rótulo explícito para não sugerir cobertura além do previsto.
