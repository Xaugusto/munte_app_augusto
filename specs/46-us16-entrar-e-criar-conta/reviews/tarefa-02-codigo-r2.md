NÃO APROVADO

# Parecer de Código — Tarefa 2 (rodada 2)

**Veredito:** NÃO APROVADO

## Apontamentos (bloqueiam)

1. **O shim de `confirmarLink` virou bypass de autenticação: o “token” passou a ser o próprio e-mail** — `apps/web/src/app/core/services/auth.service.ts:63,69-80`

   Regra violada: `docs/architecture.md` §2.1 — “a sessão só existe depois que o aluno clica no link e o supabase-js a estabelece”; ID21 (“expirado/inválido bloqueia”) e §2.2/ ID28 (nada de sessão paralela fora do client). A validação de domínio da spec CA9 não substitui a posse do link de CA1/CA8.

   Evidência do diff:
   - `auth.service.ts:63` passa a devolver `` `${emailRedirectTo}?token=${encodeURIComponent(emailNormalizado)}` `` — o token é o e-mail codificado.
   - `auth.service.ts:70-80` faz `decodeURIComponent(token)`, checa só o domínio e chama `gravarSessao({ email })`, retornando `'valido'` sem consultar `getSession()`/`onAuthStateChange()` nem qualquer artefato do Supabase.
   - `auth.service.spec.ts:64-68` e `:166-173` formalizam esse comportamento como esperado.
   - Caminho de exploração com arquivos não alterados pelo diff: `features/auth/login/login.ts:34-35` publica a URL devolvida como link clicável; `features/auth/auth-callback/auth-callback.ts:19-21` repassa o `token` da query; `core/guards/auth.guard.ts:6` confia em `autenticado()`, derivado da sessão gravada.

   Prejuízo concreto: qualquer visitante pode abrir `/auth/callback?token=fulano%40alunos.utfpr.edu.br`, sem ter recebido ou clicado no e-mail, e obter sessão como aquele aluno. Isso invalida RN14/CA1/CA8, libera rotas protegidas e permite agir com o `driverId` de outrem. Não é problema pré-existente: antes do diff, `confirmarLink` consultava `magicLinks` por token aleatório com expiração; a vulnerabilidade é introduzida por esta mudança. A decisão de triagem #3 pediu manter o shim “com `?token=` e retorno `'valido'` quando aplicável” — o diff aplicou a forma, mas o “quando aplicável” virou “para qualquer e-mail do domínio”.

## Sugestões (não bloqueiam)

- `auth.service.spec.ts:117-139`: o teste de CA2 continua tautológico — `expect(usuarios[0]).toBe(usuarios[1])` compara o mesmo objeto inserido pelo próprio `mockImplementation` (`:120-123`); o service descarta `data.user`. Vale asseverar apenas o repasse do mesmo e-mail nas duas chamadas e deixar a unicidade real para a verificação manual da Tarefa 4, como o plano prevê.
- `auth.service.ts:60-65`: `switchMap` traduz o erro e `catchError` traduz de novo. Hoje `erroTraduzido` é idempotente para `Error`, mas um único `catchError` evita depender disso.
- `auth.service.ts:101`: `new Error(String(erro))` transforma objeto simples em `[object Object]`, poluindo o `ErrorHandler`.
- `auth.service.spec.ts:32,51,147,163`: `localStorage.clear()` apaga também `munte.filtroBusca` (`architecture.md` §8); `removeItem('munte.sessao')` deixaria o teste isolado sem afetar chave alheia.
- A suíte de `autenticado()` foi removida sem substituta, mas o método continua sendo usado por `auth.guard.ts:6`. Um teste mínimo de regressão evita descobrir a quebra só na Tarefa 5.
- `supabase-client.ts:6-9` agora registra o token com `providedIn: 'root'` enquanto `app.config.ts:13` segue usando `provideSupabaseClient()`. Não é dupla fonte de import (a correção #2 foi feita), mas são dois caminhos de registro para o mesmo singleton.

## Verificação de comandos

- `npm run test:ci`: executado em `apps/web` — **25 arquivos / 198 testes passaram**.
- O comando composto `npm run test:ci && npm run build && npm run lint` foi negado pela configuração de permissões do harness; `npm run build` e `npm run lint` não estão liberados e, portanto, **não foram executados**. O parecer fica incompleto quanto ao “fecha verde” desses dois comandos. A alteração pedida na triagem #5 (`_url`/`_chave` → `url`/`chave` em `supabase-client.spec.ts:11-13`, com uso no retorno do mock) está presente no diff, mas não pôde ser confirmada pelo lint.

## Decisões de triagem r1 avaliadas

- #1 (suíte vermelha), #2 (`supabase-client.token.ts` com duas fontes) e #4 (`Injector`/`runInInjectionContext`): **corrigidas no diff** — token apenas em `supabase-client.ts`, `private readonly supabase = inject(SUPABASE_CLIENT)` em `auth.service.ts:35`, suíte verde.
- #3 (shims): corrigida quanto ao formato (`?token=` restaurado, `'valido'` restaurado), mas com o defeito de segurança do apontamento 1.
- #5 (lint): mudança aplicada; execução bloqueada pelo harness, conforme registrado acima.

## Observações fora do escopo deste diff

- `TODO #25`, `munte.sessao` e a coleção `magicLinks` no `db.json` permanecem por decisão explícita do plano (Tarefa 8); não são apontamentos desta rodada.
- Candidatos a Issue de manutenção: nenhum novo. O apontamento bloqueante é inteiramente introduzido por este diff.
