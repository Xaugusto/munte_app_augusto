# Decisões — Tarefa 2, rodada 1

| # | Apontamento (resumo) | Parecer | Decisão | Justificativa |
| --- | --- | --- | --- | --- |
| 1 | Suíte vermelha no revisor: teste da Tarefa 1 falhou após mudança do grafo do mock | código | aceito | Reverter a extração do token e manter a suíte 100% verde. |
| 2 | Token de injeção extraído para novo arquivo fora do previsto, criando duas fontes de import | código | aceito | Remover `supabase-client.token.ts` e exportar `SUPABASE_CLIENT` apenas de `supabase-client.ts`, evitando duas fontes de import. |
| 3 | Shims compatíveis mudaram o contrato e quebram login/callback legados | código | aceito | Manter `solicitarLink` e `confirmarLink` funcionando no fluxo legado (com `?token=` e retorno `'valido'` quando aplicável) até as Tarefas 3 e 4 substituírem login e callback. |
| 4 | Client resolvido por contexto de injeção manual, com `Injector` e `runInInjectionContext` | código | aceito | Injetar o client diretamente como campo da classe (`private readonly supabase = inject(SUPABASE_CLIENT)`), removendo o `Injector` e o `runInInjectionContext`. |
| 5 | Correção adicional pedida pelo usuário: 2 erros de lint em `supabase-client.spec.ts` (`_url`, `_chave`) | usuário | aceito | Fazer `npm run test:ci`, `npm run build` e `npm run lint` passarem todos verdes. |
