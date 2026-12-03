# Parecer de Conformidade — Tarefa 8

**Veredito:** APROVADO

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA4: com algo alterado, "Cancelar" pergunta "Descartar as alterações? O que você mudou será perdido." | atendido | `apps/web/src/app/features/driver/ride-offer-edit/ride-offer-edit.ts` (`cancelar()`, `mensagemDeDescarte`); spec "com algo alterado, \"Cancelar\" pergunta uma vez..." |
| CA4: confirmando, volta aos detalhes (`/ofertas/<id>`) sem nada salvo | atendido | `ride-offer-edit.ts` `cancelar()` navega para `['/ofertas', id]`; o teste confere `atualizar` não chamado e a URL `/ofertas/7` |
| CA4: recusando, continua na edição com o que foi digitado | atendido | testes de recusa por "Cancelar" e por link: a URL fica `/ofertas/7/editar` e Vagas continua `'2'` |
| CA4: sair por link ou pelo voltar do navegador também pergunta | atendido | `apps/web/src/app/app.routes.ts` com `canDeactivate: [confirmarDescarteGuard]` na rota de edição; testes com `navigateByUrl('/inicio')` (confirmar e recusar) |
| CA4: sem alteração, sair não pergunta | atendido | `podeSair()` devolve `form.pristine \|\| saidaLiberada()`; testes "sem alteração, Cancelar..." e "só passando pelos campos..." |
| Plano: o guard usa a mensagem da tela quando ela tem uma, e a padrão quando não tem | atendido | `apps/web/src/app/core/guards/confirmar-descarte.guard.ts` (`tela.mensagemDeDescarte ?? MENSAGEM_DE_DESCARTE`); novo teste no `confirmar-descarte.guard.spec.ts`; o teste que já existia cobre a mensagem padrão |
| Plano: depois de salvar, não pergunta | atendido | `saidaLiberada.set(true)` no `next` do salvar; teste "depois de salvar uma alteração..." |
| Decisão do usuário (1): "Cancelar" pergunta uma vez, libera a saída e vai para os detalhes; sem alteração, vai direto | atendido | `cancelar()` liga `saidaLiberada` antes de navegar, e o guard não pergunta de novo (o teste confere `toHaveBeenCalledTimes(1)`) |
| Decisão do usuário (2): "Cancelar" fica desligado enquanto `enviando()` | atendido | `apps/web/src/app/features/driver/ride-offer-edit/ride-offer-edit.html` `[disabled]="enviando()"`; teste "com o envio pendente, Cancelar fica desligado" |
| Abandono "fechar a aba" | fora desta tarefa (fora de escopo pela spec) | — |
| Demais CAs (CA1–CA3, CA5–CA12) | fora desta tarefa | — |

Testes: rodei `npm test` pelo PowerShell com `C:` maiúsculo. Passaram as 29 suítes e os 292 testes.

A implementação segue a decisão do plan.md (linha 29: `mensagemDeDescarte?` opcional em `PodeSair`, guard com fallback, "Cancelar" volta aos detalhes) e mexe só nos arquivos previstos. Fora o teste de que "Cancelar" é `type="button"`, que só protege contra envio acidental do formulário, não há comportamento além do que a spec pediu.

## Apontamentos

