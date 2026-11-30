APROVADO

# Parecer de Código — Tarefa 1

**Veredito:** APROVADO. Nenhum apontamento bloqueante no diff. Única ressalva: a verificação ficou incompleta porque `npm run build` não está liberado no harness de permissão deste revisor (só `npm run test*` foi autorizado).

## Apontamentos (bloqueiam)

Nenhum apontamento bloqueante identificado no diff `b8441d0bbbcdd14cec073c2e04356465eb507608`.

## Evidências avaliadas

1. **Escopo exatamente o previsto** — `git status --short` mostra os 7 arquivos do plano: `apps/web/package.json`, `package-lock.json`, `environment.ts`, `environment.development.ts`, `supabase-client.ts`, `supabase-client.spec.ts` e `app.config.ts`. Nenhum arquivo de feature, guard, interceptor ou componente foi tocado nesta tarefa.
2. **Dependência autorizada** — `apps/web/package.json:24` e `package-lock.json` adicionam `@supabase/supabase-js@2.120.0`, declarado em `docs/architecture.md:21` na linha “Biblioteca de Autenticação”. O pin exato segue `plan.md:15` (“a Tarefa 1 fixa a versão efetiva”).
3. **Client isolado na camada correta** — `supabase-client.ts:5-16` cria `SUPABASE_CLIENT` via `InjectionToken` e `useFactory` em `core/services/`, sem expor o client a componentes. Isso respeita a regra de dependência de `docs/architecture.md:100-103` (`core/*` não importa `features/*` nem `shared/*`) e o contrato de `docs/architecture.md:37` (“componentes, guard e interceptor não acessam o client diretamente”). `app.config.ts:11` apenas registra o provider; nenhum consumidor indevido aparece no diff.
4. **Ambientes e segurança** — `environment.ts` e `environment.development.ts` passam a `supabase: { url, publishableKey }`, com valores públicos `https://…supabase.co` e `sb_publishable_…`, exatamente como `docs/architecture.md:40-42` e ID28 (`docs/architecture.md:228`) permitem. Busca no repositório encontrou `sb_secret_` apenas no texto da própria spec (`supabase-client.spec.ts:55,57-58`) e na documentação — nenhuma chave secreta real foi introduzida. O antigo `SUPABASE_URL`/`SUPABASE_ANON_KEY` não sobrou em nenhum arquivo de código, então o rename não deixa consumidor quebrado.
5. **TDD compatível com o plano** — `supabase-client.spec.ts:23-61` cobre as três asserções exigidas em `plan.md:23`: (a) factory chama `createClient` com `url` e `publishableKey`, (b) override de `SUPABASE_CLIENT` evita `createClient`, (c) nenhum environment contém `sb_secret_`. Como a base não tinha dependência, provider nem propriedades renomeadas, a suíte seria RED se executada antes. O diff não prova a ordem cronológica do RED, mas não traz nada que a contradiga.
6. **Angular 20+ / TypeScript estrito** — os arquivos novos não usam decorator, `NgModule`, `*ngIf`, `*ngFor`, `any` nem injeção por construtor; `type SupabaseClient` é import-only e foi eliminado em runtime. `npm run test:ci` compilou app + specs sem erro sob `tsconfig.json:6-22` (`strict`, `strictTemplates`, `noImplicitReturns`).
7. **Teste não acoplado a detalhe frágil** — o mock de `@supabase/supabase-js` substitui a fronteira externa; as asserções verificam o contrato público do factory/provider, não estrutura interna do client. O fake em `clienteFalso` segue exatamente os quatro métodos previstos em `plan.md:7`.

## Sugestões (não bloqueiam)

- `package-lock.json` registra `engines: { "node": ">=22.0.0" }` para `@supabase/supabase-js@2.120.0` e seus pacotes, mas o repo não declara versão do Node (não há `.nvmrc`, `engines` no `package.json` da raiz nem workflow de CI encontrado). Vale confirmar que o ambiente de CI/Vercel usa Node ≥ 22 ou declarar `engines` explicitamente; com `engine-strict`, uma instalação em Node 20 falharia.
- O `createClient` em `supabase-client.ts:9` depende dos defaults da lib para `persistSession`, `autoRefreshToken` e `detectSessionInUrl` (CA3 e retorno do link). Como `docs/architecture.md:37-38` trata isso como contrato, explicite essas opções quando o `AuthService`/callback entrarem, para uma mudança de default da biblioteca não alterar silenciosamente o fluxo.
- `SUPABASE_CLIENT` hoje é provider global em `app.config.ts:11`. Quando a Tarefa 2 ligar o token ao `AuthService`, mantenha a disciplina de não injetá-lo em componentes, guard ou interceptor — o token global torna isso tecnicamente possível, ainda que o diff atual não o faça.

## Observações fora do escopo deste diff

- `docs/architecture.md:49` define `npm run test:ci` como “CI + coverage”, mas `apps/web/package.json:10` (`ng test --watch=false`, arquivo não tocado por esta tarefa) não gera cobertura. Candidato a Issue de manutenção.
- Não há diretório `reviews/` em `specs/46-us16-entrar-e-criar-conta/`; a constituição (`utf-rules.md:45`) exige o parecer gravado em `reviews/tarefa-01-codigo-r1.md`. Como revisor somente leitura, apenas registro — a gravação é responsabilidade do fluxo, não deste parecer.

## Verificação executada

- ✅ `npm run test:ci` em `apps/web`: **25 arquivos / 201 testes passaram**, incluindo o chunk `spec-app-core-services-supabase-client.js`.
- ⚠️ `npm run build`: **não executado**. O comando combinado do despacho foi recusado pela política de permissão do shell e `npm run build` não consta na lista de comandos liberados. Não tentei alternativa (`npx ng build`, redirecionamento etc.) para não burlar a trava. O `ng test` compilou o app sob TypeScript estrito, mas não substitui o build de produção com `fileReplacements`/budgets; por isso o parecer é APROVADO com verificação incompleta nesse ponto.
