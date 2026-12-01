APROVADO

# Parecer de Conformidade — Tarefa 1 (reavaliação final)

**Veredito:** APROVADO — sem apontamentos de conformidade no diff. Ressalva de verificação abaixo (`npm run build` não executado neste harness).

## Critérios verificados

| Critério (spec / plano / texto literal da tarefa) | Situação | Onde |
| --- | --- | --- |
| Dependência `@supabase/supabase-js` instalada e versão efetiva fixada | atendido | `apps/web/package.json:24` (`2.120.0`), `package-lock.json:35` e `:5230+`; conferido em `node_modules/@supabase/supabase-js/package.json:3` (fora do diff) |
| Provider/factory em `core/services/`, com token de injeção e client criado uma única vez | atendido | `apps/web/src/app/core/services/supabase-client.ts:6,8-10,12-17`; registrado em `apps/web/src/app/app.config.ts:6,13` |
| Environments com `supabase: { url, publishableKey }`, indentação de 2 espaços e valores públicos atuais | atendido | `apps/web/src/environments/environment.ts:1-6` e `environment.development.ts:1-6` |
| Teste prova que o factory lê `environment.supabase.url` e `.publishableKey` | atendido | `supabase-client.spec.ts:22-30`; suíte verde: 25 arquivos / 201 testes |
| Teste prova que o provider é substituível por cliente falso sem chamar `createClient` | atendido | `supabase-client.spec.ts:32-51` (`useValue` sobrepõe `provideSupabaseClient()`; `expect(createClient).not.toHaveBeenCalled()`) |
| Teste prova que nenhuma chave `sb_secret_` aparece | atendido | `supabase-client.spec.ts:53-60`; varredura no workspace encontrou `sb_secret_` somente dentro dessas próprias asserções |
| Nenhuma chave secreta e nenhum comentário proibido / TODO antecipado no diff | atendido | diff inteiro contra `b8441d0b` — sem `sb_secret_`, sem `// TODO #25/#47/#48/#49` (estes pertencem às Tarefas 2 e 8) |
| Base técnica para CA1, CA2, CA3, CA4, CA6, CA7 e CA11, sem provar critério isoladamente | coerente; critérios fora desta tarefa | `plan.md:22`; `spec.md:18-35` seguem desmarcados |
| `npm run test:ci` verde em `apps/web` | atendido | execução real: `Test Files 25 passed`, `Tests 201 passed`, incluindo `spec-app-core-services-supabase-client.js` |
| `npm run build` verde em `apps/web` | **não atestado** | verificação não executada (limitação de permissão — ver abaixo) |

## Apontamentos bloqueantes

Nenhum. Não há não-conformidade com a spec, com o plano ou com o texto literal da tarefa no diff; o comentário proibido apontado na reavaliação anterior não aparece mais.

## Verificação pendente (limitação do revisor, não apontamento de código)

- O comando despachado `npm run test:ci && npm run build` foi negado pela política de permissões do harness (apenas `npm run test*` está liberado). Executei `npm run test:ci` isoladamente, verde. **`npm run build` não rodou**, portanto o item “Fecha verde: `npm run test:ci` e `npm run build`” (`plan.md:25`) fica sem atestado integral neste parecer. O output do `test:ci` mostra apenas a compilação do bundle de testes (“Application bundle generation complete”), que não substitui o build de produção.

## Sugestões (separadas, não bloqueantes)

1. Rodar `npm run build` em `apps/web` em uma sessão com permissão liberada e anexar o resultado ao registro da tarefa, fechando a ressalva acima.
2. Fazer o fluxo `utf-task` gravar este parecer em `specs/46-us16-entrar-e-criar-conta/reviews/tarefa-1-conformidade-r2.md` — esta revisão foi somente leitura; nenhum arquivo foi editado.
