APROVADO — com ressalva de verificação: `npm run build` não pôde ser executado neste harness (comando negado por permissão; só `npm run test*` está liberado). `npm run test:ci` passou: 25 arquivos, 201 testes.

# Parecer de Conformidade — Tarefa 1

**Veredito:** APROVADO

## Critérios verificados

| Critério (da spec/plano/tarefa) | Situação | Onde |
| --- | --- | --- |
| Dependência `@supabase/supabase-js` instalada, versão efetiva fixada e conferida (plano, linha 15) | atendido | `apps/web/package.json:24` (`"2.120.0"`, sem `^`); `package-lock.json` (hunks `@@ -32,6 +32,7 @@` e `@@ -5226,6 +5227,116 @@`); `node_modules/@supabase/supabase-js/package.json:3` (`"version": "2.120.0"`) |
| Environments com `supabase: { url, publishableKey }`, indentação de 2 espaços e valores públicos atuais (plano, linha 6; spec, linha 41) | atendido | `apps/web/src/environments/environment.ts:2-5` e `environment.development.ts:2-5` — `SUPABASE_URL`/`SUPABASE_ANON_KEY` renomeados para `url`/`publishableKey`; valor `sb_publishable_…` preservado |
| Nenhuma chave `sb_secret_` no repositório/diff (spec, linhas 42 e 56; arquitetura, Seção 2.2/ID28) | atendido | diff completo: nenhuma ocorrência de `sb_secret_` fora do literal negativo do teste; `supabase-client.spec.ts:54-61` |
| Factory lê `environment.supabase.url` e `environment.supabase.publishableKey` (texto literal da Tarefa 1) | atendido | `apps/web/src/app/core/services/supabase-client.ts:8-10`; prova em `supabase-client.spec.ts:23-31` |
| Provider injetável por token, substituível por cliente falso sem chamar `createClient` (plano, linhas 5 e 7) | atendido | `supabase-client.ts:6,12-17` (`InjectionToken`, `useFactory`); `app.config.ts:7,13`; prova em `supabase-client.spec.ts:33-52` (override com `{ provide: SUPABASE_CLIENT, useValue: clienteFalso }` e `expect(createClient).not.toHaveBeenCalled()`) |
| Cliente falso com `signInWithOtp`, `getSession`, `onAuthStateChange`, `signOut` via `vi.fn`; nenhuma chamada real a `createClient`/rede (plano, linha 7) | atendido | `supabase-client.spec.ts:12-16,34-41` |
| Arquivos previstos entregues (texto literal da Tarefa 1) | atendido | `apps/web/package.json`, `package-lock.json`, `environment.ts`, `environment.development.ts`, `supabase-client.ts` + spec, `app.config.ts` — todos presentes no diff |
| Escopo: base técnica para CA1, CA2, CA3, CA4, CA6, CA7 e CA11, sem provar critério isoladamente (texto literal; spec, linhas 18-35) | atendido | diff contém apenas os 7 arquivos acima; nenhuma tela, guard, interceptor ou `AuthService` alterado |
| Fecha verde: `npm run test:ci` e `npm run build` em `apps/web` (texto literal) | parcialmente verificado | `npm run test:ci`: 25/25 arquivos e 201/201 testes passaram; `npm run build`: **não executado** — permissão de shell negada (`npm run build` fora do allowlist), não há evidência de falha no código |

## Apontamentos bloqueantes

Nenhum.

## Sugestões

1. **Executar o build fora deste harness restrito** para fechar literalmente o item "Fecha verde". Não o fiz porque o comando foi negado por permissão; isto é limitação do parecer, não apontamento de não conformidade.
2. **Fortalecer, se desejar, a asserção de segredo** em `supabase-client.spec.ts:57-58`: hoje ela verifica apenas `url` e `publishableKey`; `expect(JSON.stringify(ambiente)).not.toContain('sb_secret_')` cobriria qualquer propriedade futura. Não é bloqueante — o diff atual não contém segredo.
3. **Registrar o parecer no fluxo**: a regra UTF-SDD (`.agents/rules/utf-rules.md`, linha 45) prevê `specs/46-us16-entrar-e-criar-conta/reviews/tarefa-01-conformidade-r1.md`. Não gravei porque o despacho é expressamente somente leitura; quem conduz o fluxo deve fazê-lo sem editar este parecer.
