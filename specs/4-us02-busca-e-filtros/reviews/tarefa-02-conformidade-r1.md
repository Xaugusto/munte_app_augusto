# Parecer de Conformidade — Tarefa 2

**Veredito:** APROVADO

Os três critérios da tarefa (CA3, CA4 e CA10) estão atendidos e cada um é provado por um teste que passa. Não encontrei apontamento bloqueante.

**Testes:** `npm test` pelo PowerShell, a partir de `C:\Users\Gabriel\Desktop\munte_app\apps\web`, terminou com 20 arquivos e 133 testes, todos passando. Os avisos de `localStorage` que aparecem na saída são do Node e não quebram nada.

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA3: com sessão, o link "Buscar caronas" aparece na barra superior e na gaveta e abre a busca | atendido | `apps/web/src/app/shared/components/header/header.ts:20` (`{ rotulo: 'Buscar caronas', caminho: '/caronas' }`, desenhado pelos dois `@for` de `header.html:7` e `:42`). O teste em `header.spec.ts:67` confere o `href="/caronas"` na barra e, depois de abrir o ☰, na gaveta. |
| CA4: busca aberta sem filtro lembrado mostra "Ida" marcado, o bairro em "Selecione", o texto "Escolha um bairro para ver as caronas." e nenhuma oferta | atendido | `ride-search.ts:19-20` (`signal('outbound')` e `signal('')`), `ride-search-filter.html:10` e `:37`, `ride-search.html:12`. O teste em `ride-search.spec.ts:66` usa as rotas reais e confere: só "Ida" marcado, as opções `['Selecione','Centro','Vila Nova']` vindas do service, valor `''` e zero `app-ride-offer-card`. O `ride-search-filter.spec.ts:61` repete a conferência no filho. |
| CA10: sem sessão, abrir a busca leva à tela Entrar, pelo mesmo guard da Início | atendido | `app.routes.ts:34-39`: rota filha `caronas` com `canActivate: [authGuard]` e `loadComponent`, dentro do `Shell` da Tarefa 1. O teste em `ride-search.spec.ts:56` navega para `/caronas` sem sessão e confere a URL final `/entrar` e a ausência de `app-ride-search`. O dublê de `AuthService` expõe `autenticado`, que é o que o `authGuard` lê (`core/guards/auth.guard.ts:6`). |
| Plano: escolher "Volta" ou um bairro atualiza o valor ligado pelo pai (`model()`, ID12) | atendido | `ride-search-filter.ts:13-14` (`model<RideDirection>('outbound')` e `model('')`). Os testes em `ride-search-filter.spec.ts:68` e `:77` usam um pai real com `[(direction)]` e `[(neighborhoodId)]` e conferem o signal do pai (`'return'` e `'2'`), e não o mock. |
| CA1, CA2, CA5, CA6, CA7, CA8, CA9 | fora desta tarefa | Tarefas 3 a 9 do plano. |

**Escopo:** o diff mexe só nos arquivos previstos para a tarefa (header ts e spec, ride-search ts/html/spec, ride-search-filter ts/html/spec e `app.routes.ts`). Não há comportamento que a spec não peça. Hoje o texto do CA4 aparece sempre, sem `@if`. Isso é coerente com esta fatia, porque ainda não existe busca; o `@if`/`@defer` é trabalho das tarefas seguintes. Os termos estão de acordo com o glossário do `docs/architecture.md`: `Neighborhood`, `RideDirection` com `'outbound' | 'return'` e `neighborhoodId`.

## Apontamentos

Nenhum. Não gravei nem alterei nenhum arquivo; usei o shell só para `git diff` e para rodar os testes.
