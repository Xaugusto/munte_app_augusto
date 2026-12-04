# Parecer de Código — Tarefa 9 (r1)

**Veredito:** APONTAMENTOS

- Diff inspecionado: `git diff 6a5eb29 --name-status`, `--stat` e por arquivo; árvore **staged, não commitada** (3 arquivos `M`).
- Régua: `docs/architecture.md` (Supabase Auth, ID21), regras Angular do repo, API pública `@supabase/supabase-js` 2.120.0.

## Apontamentos (bloqueiam)

1. **`reprocessarLink` não normaliza rejeição de `setSession`, podendo escapar da classificação retryable/inválido.**
   - **Referência:** `docs/architecture.md` Seção 2.1/ID21 (falha de rede no fluxo de link deve informar erro e permitir nova tentativa; CA6); robustez de tratamento de erro.
   - **Arquivo:** `apps/web/src/app/core/services/auth.service.ts:151`.
   - **Problema:** `setSession` é aguardado sem `try/catch` ou normalização `.then(..., erro => ({ error: erro }))`. Se a Promise rejeitar (em vez de retornar `{ error }`), a exceção sobe sem virar `FalhaAoConcluirAcessoError` nem `LinkInvalidoError`. No `AuthCallback`, o erro cai no `errorHandler` genérico (`auth-callback.ts:42`), sem exibir a mensagem de falha de comunicação nem o botão “Tentar novamente”, quebrando o fluxo de retentativa do CA6 justamente no cenário de rede instável.

## Sugestões (não bloqueiam)

- `apps/web/src/app/core/services/auth.service.ts:66,158`: `parametrosDoLink` fica retido por toda a vida do serviço, inclusive após sucesso. Não há vazamento além do que já existe nos signals de sessão/token, mas limpar os parâmetros após concluir/rejeitar definitivamente reduziria estado sensível residual em memória.
- `apps/web/src/app/core/services/auth.service.spec.ts:351`: o nome do caso menciona “getSession sem sessão e sem erro durante falha de rede”, mas o gatilho efetivo da falha é o `setSession` retryable. Renomear tornaria a intenção do teste mais clara.

## Observações fora do escopo

- Nenhuma.
