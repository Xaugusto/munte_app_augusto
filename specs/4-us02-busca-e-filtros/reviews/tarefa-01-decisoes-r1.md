# Decisões — Tarefa 1, rodada 1

| # | Apontamento (resumo) | Parecer | Decisão | Justificativa |
| --- | --- | --- | --- | --- |
| 1 | O `shell.spec.ts` (em `shared/`) importa as rotas reais (`app.routes`, que trazem `core/guards` e as telas de `features/`), copia a chave `munte.sessao` do `AuthService` e confere textos das telas — contraria "shared/* NÃO importa core/* nem features/*" (seção 4) | código | aceito | |
| a | (sugestão promovida) O teste de layout exige classes de estilo (`p-4`, `md:p-8`, `bg-background`, `text-texto`); basta conferir as de estrutura (`flex`, `min-h-screen`, `flex-col` no host; `flex-1` no `<main>`) | código | aceito | |
| b | (sugestão promovida) O CA7 da US12 fica provado duas vezes (`app.spec.ts` e `shell.spec.ts`); com a correção, cada um prova uma parte | código | aceito | |
| c | (sugestão promovida) O `app.spec.ts` usa `provideRouter(routes)` sem `withComponentInputBinding()`, diferente do `app.config.ts` | código | aceito | |
