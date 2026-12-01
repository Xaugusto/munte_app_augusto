# Parecer de Conformidade — Tarefa 9 (r1)

**Veredito:** APONTAMENTOS

- Diff inspecionado: `git diff 6a5eb29 -- apps/web/src/app/core/services/auth.service.ts apps/web/src/app/core/services/auth.service.spec.ts apps/web/src/app/features/auth/auth-callback/auth-callback.spec.ts` (também `--stat`, `--cached`, `git status --short`).
- Árvore confirmada como staged, não commitada (3 arquivos `M`).

**Verificações realizadas**
- CA6/CA9: `FalhaAoConcluirAcessoError` mantém a mensagem decidida ("Não foi possível concluir seu acesso. Verifique sua conexão e tente novamente.") e o callback exibe "Tentar novamente" (`auth.service.ts:45-50`, `auth-callback.ts:38-41`, `auth-callback.html:15-28`). Link inválido/expirado continua mapeado para `LinkInvalidoError`/"e-mail não permitido ou link inválido" com "Solicitar novo link" (`auth.service.ts:38-43,130-132,152-161`, `auth-callback.html:3-13`).
- Retry/reprocessamento: teste de service limpa a URL após a falha e comprova 2ª chamada a `setSession` com os mesmos parâmetros (`auth.service.spec.ts:375-400`); teste de integração do callback usa `AuthService` real + client falso, limpa a URL, clica "Tentar novamente" e comprova reprocessamento real e navegação para `/inicio` (`auth-callback.spec.ts:142-222`).
- Contrato CA6: os testes não mascaram a falha com `getSession()` retornando `error`; usam `getSession -> { session:null, error:null }` e falha de rede em `setSession` com `AuthRetryableFetchError` (`auth.service.spec.ts:351-373`, `auth-callback.spec.ts:159-175`), coerente com 2.120.0.
- Execução: `cd apps/web && npm run test:ci` passou (26 arquivos, 226 testes).

## Apontamentos

1. **CA1/CA9 — novo link válido deve ser processável; link inválido/expirado não deve ser concluído por tokens de outro link.**
   - **Arquivo:** `apps/web/src/app/core/services/auth.service.ts:164-176` (retenção) e uso em `122-145`.
   - **Problema:** `reterParametrosDoLink()` só captura tokens da URL quando `parametrosDoLink` ainda está vazio (`if (this.parametrosDoLink) { return; }`). Como o `AuthService` é singleton, parâmetros retidos de uma tentativa anterior permanecem no serviço. Em uma nova abertura de `/auth/callback` com tokens diferentes na URL, se `restaurarSessao()`/`getSession()` não produzir sessão (cenário de falha de rede na inicialização descrito na Tarefa 9), o fluxo cai em `reprocessarLink(this.parametrosDoLink)` e reprocessa os tokens antigos retidos, em vez dos tokens presentes no link atual. Isso pode bloquear a conclusão de um link novo válido ou aplicar o resultado de tokens antigos; não há cobertura para esse caso.
