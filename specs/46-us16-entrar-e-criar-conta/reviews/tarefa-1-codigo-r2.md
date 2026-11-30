APROVADO

# Parecer de Código — Tarefa 1

**Veredito:** APROVADO. Nenhum apontamento bloqueante no diff `b8441d0bbbcdd14cec073c2e04356465eb507608`. Esta é a reavaliação final após a remoção do comentário proibido: nenhuma linha adicionada no diff contém comentário de TODO/instrução — o arquivo novo `supabase-client.ts` (`@@ -0,0 +1,17 @@`) contém apenas imports, `InjectionToken`, factory e provider.

## Apontamentos (bloqueiam)

Nenhum item bloqueante a numerar. As verificações que poderiam reprovar passaram, conforme as evidências do diff abaixo.

## Evidências avaliadas

1. **Escopo** — o diff toca exatamente os 7 arquivos previstos (`apps/web/package.json`, `package-lock.json`, `environment.ts`, `environment.development.ts`, `supabase-client.ts` + spec, `app.config.ts`) mais `specs/46-us16-entrar-e-criar-conta/plan.md` (`@@ -18,7 +18,7 @@`), que é apenas a marcação `[x]` da tarefa pelo fluxo UTF-SDD (`utf-rules.md:45-47`). Nenhuma feature, componente, guard ou interceptor foi alterado; a tarefa continua sendo só base técnica, sem provar CA isolado.
2. **Dependência autorizada** — `apps/web/package.json` (`@@ -21,6 +21,7 @@`) e `package-lock.json` (`@@ -32,6 +32,7 @@`, `@@ -5226,6 +5227,116 @@`, `@@ -8467,6 +8578,14 @@`) adicionam `@supabase/supabase-js@2.120.0` com pin exato. A biblioteca está declarada em `docs/architecture.md:21` e ID21 (`:222`); a versão fixa atende ao plano.
3. **Camada e DI** — `supabase-client.ts:5-16` define `SUPABASE_CLIENT` como `InjectionToken<SupabaseClient>` e `provideSupabaseClient()` com `useFactory: criarSupabaseClient`, em `core/services/`. `app.config.ts` (`@@ -3,11 +3,13 @@`) só registra o provider. Não há `HttpClient` em componente, nem import de `features/*` ou `shared/*` em `core/*` — `docs/architecture.md:20,37,100-103`. A indireção do token não é gratuita: o próprio plano exige que o client seja substituível por um falso nos testes.
4. **Angular 20+ / TypeScript estrito** — os arquivos novos não usam `NgModule`, `standalone: true`, decoradores de input/output, injeção por construtor, `*ngIf`/`*ngFor`, `any`, valores soltos de cor ou CSS por componente. `type SupabaseClient` é import-only. `npm run test:ci` compilou app + specs sem erro.
5. **Segurança** — `environment.ts` e `environment.development.ts` (`@@ -1,6 +1,6 @@`) passam a `supabase: { url, publishableKey }` com URL e `sb_publishable_…`, explicitamente versionáveis em `docs/architecture.md:40-42` e ID28 (`:228`). Não há `sb_secret_` em nenhuma linha adicionada; a única ocorrência no diff é o literal negativo do teste (`supabase-client.spec.ts:56-57`). Busca no repositório confirma o mesmo. Os antigos `SUPABASE_URL`/`SUPABASE_ANON_KEY` não sobraram em nenhum consumidor, então o rename não deixa código quebrado.
6. **TDD** — `supabase-client.spec.ts:23-61` cobre as três asserções do texto da tarefa: factory chama `createClient` com `url`/`publishableKey`; override de `SUPABASE_CLIENT` devolve o cliente falso sem chamar `createClient`; nenhum environment contém segredo. O mock substitui a fronteira externa, não detalhe interno do client. A ordem cronológica do RED não é provável pelo diff, mas nada no diff a contradiz.
7. **Teste executado** — `npm run test:ci` em `apps/web`: **25 arquivos / 201 testes passaram**, incluindo o chunk `spec-app-core-services-supabase-client.js`.

## Sugestões (não bloqueiam)

- `package-lock.json` registra `engines: { "node": ">=22.0.0" }` para `@supabase/supabase-js@2.120.0` e dependentes, mas o repo não declara versão do Node. Confirmar CI/Vercel em Node ≥ 22 ou declarar `engines` explicitamente; com `engine-strict`, Node 20 falharia no install.
- `createClient` em `supabase-client.ts:9` ainda depende dos defaults da lib para `persistSession`, `autoRefreshToken` e `detectSessionInUrl`. Como CA1/CA3 dependem da restauração pelo link, explicite essas opções quando o `AuthService` entrar, para um change de default da biblioteca não alterar o fluxo silenciosamente.
- `SUPABASE_CLIENT` está global em `app.config.ts`; na Tarefa 2, mantenha o token restrito a `core/services/` — guard, interceptor e componentes não devem injetá-lo diretamente (`docs/architecture.md:37-38`).
- O teste de segredo verifica só `url` e `publishableKey`. `expect(JSON.stringify(ambiente)).not.toContain('sb_secret_')` cobriria também propriedades futuras.
- O factory importa sempre `environment.ts`; hoje os dois environments são idênticos, mas se `fileReplacements` divergir depois, vale um teste específico do arquivo efetivo de produção.

## Verificação executada

- ✅ `npm run test:ci` em `apps/web`: 25/25 arquivos e 201/201 testes verdes.
- ⚠️ `npm run build`: **não executado**. O comando combinado do despacho foi recusado pela política de permissões e `npm run build` não está no allowlist deste harness. Não tentei alternativa (`npx ng build`, redirecionamento etc.) para não burlar a trava. O `ng test` compilou sob TypeScript estrito, mas não substitui o build de produção com `fileReplacements`/budgets; o item “Fecha verde” fica, portanto, literalmente incompleto neste parecer — sem evidência de falha no código.

## Observações fora do escopo deste diff

- `docs/architecture.md:49` define `npm run test:ci` como “CI + coverage”, mas `apps/web/package.json:10` (`ng test --watch=false`, não tocado aqui) não gera cobertura. Candidato a Issue de manutenção.
- A gravação deste parecer em `reviews/tarefa-01-codigo-r2.md` é responsabilidade do fluxo UTF-SDD (`utf-rules.md:45`); como revisor somente leitura, não editei nada.
