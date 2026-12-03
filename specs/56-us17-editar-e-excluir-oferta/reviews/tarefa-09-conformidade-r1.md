# Parecer de Conformidade — Tarefa 9

**Veredito:** APROVADO

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA5: ao tocar em "Excluir", o navegador pede a confirmação "Excluir esta oferta? Ela some da busca." (decisão da equipe: caixa de confirmação do navegador) | atendido | `apps/web/src/app/features/driver/ride-offer-detail/ride-offer-detail.ts` (`excluir()`, `window.confirm` com o texto exato); `ride-offer-detail.html` (`(click)="excluir()"` no botão "Excluir") |
| CA5: confirmando, a oferta é apagada (e com isso some da busca) | atendido | `ride-offer-detail.ts` chama `rideOfferService.apagar(this.oferta().id)`. O `apagar` já existia em `core/services/ride-offer.service.ts:97` (DELETE no Supabase). O teste prova que `apagar` é chamado 1 vez com `'7'`. "Some da busca" vem do próprio DELETE no banco, que a busca (US02) lê. |
| CA5: depois disso o app vai à tela Início com "Oferta excluída." | atendido | `ride-offer-detail.ts` navega para `/inicio?excluida=1` só no `next`; `inicio.ts` declara `excluida = input<string>()` (o `withComponentInputBinding()` já está em `app.config.ts:12`); `inicio.html` mostra `<p role="status">Oferta excluída.</p>`. Testes: no spec dos detalhes, a URL final é `/inicio?excluida=1`; no `inicio.spec.ts`, com `?excluida=1` o aviso aparece, e sem o parâmetro ele não aparece. |
| CA5: se não confirmo, nada muda | atendido | `ride-offer-detail.ts`: `return` antes de chamar o serviço. O teste prova que a pergunta foi feita, que `apagar` não foi chamado, que a URL continua `/ofertas/7` e que os detalhes ainda aparecem. |
| Decisão do usuário nesta tarefa: no `error` do subscribe, o erro só vai ao ErrorHandler, com teste | atendido | `ride-offer-detail.ts` (`error: erro => this.errorHandler.handleError(erro)`). O teste prova `handleError` chamado com o erro e a URL mantida em `/ofertas/7`. Não há signals `excluindo`/`falhaAoExcluir`, mensagem de falha nem "Excluindo…", como decidido. |
| CA10 (falha ao excluir) e CA12 ("Excluindo…" e o toque duplo) | fora desta tarefa | Ficam para a Tarefa 10, por decisão do usuário. |
| CA6 e CA7 (RLS e oferta passada) | fora desta tarefa | Não foram tocados no diff. |

Testes rodados pelo PowerShell (`C:\Users\Gabriel\Desktop\munte_app`, `npm test`): 29 arquivos e 297 testes, todos passando.

Os testes provam o critério diretamente. A pergunta é conferida com o texto exato, o `apagar` com o id, a navegação pela URL real do Router, e o aviso pelo DOM renderizado. Nenhum deles testa só o próprio mock. Não encontrei escopo inflado: os arquivos alterados são exatamente os previstos no plan.md para a Tarefa 9.

## Apontamentos

