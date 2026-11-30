# Decisões — Tarefa 2, rodada 2

Apontamentos bloqueantes apresentados ao usuário, com a decisão tomada:

1. **ACEITO** — `supabase-client.ts:6-9` / `supabase-client.spec.ts:25`: manter `SUPABASE_CLIENT = new InjectionToken<SupabaseClient>('SUPABASE_CLIENT')` sem `providedIn: 'root'`, para que `provideSupabaseClient()` no `app.config.ts` seja a única fonte e o teste da Tarefa 1 passe 100% sem avisos de `Multiple GoTrueClient`.
2. **ACEITO** — `auth.service.ts:63,69-80`: no shim de `confirmarLink`, não usar o próprio e-mail como token; guardar um token aleatório efêmero em memória no `AuthService` durante `solicitarLink` e validar contra ele no `confirmarLink`, invalidando após o uso, até a Tarefa 4 substituir o callback.

## Encerramento

Conforme `.agents/workflows/utf-task.md:99`, **algum apontamento aceito na rodada de revisão 2 encerra a tarefa**: PARE. Não existe rodada 3. Nenhuma correção de código foi aplicada; os pareceres desta rodada estão em `tarefa-02-conformidade-r2.md` e `tarefa-02-codigo-r2.md`.
