# Parecer de Conformidade — Tarefa 6

**Veredito:** APROVADO

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA2: salvar com horário, vagas ou observações válidos manda os novos dados (`atualizar(id, {departureTime ISO, totalSeats, notes})`) | atendido | `apps/web/src/app/features/driver/ride-offer-edit/ride-offer-edit.ts` (método `salvar`), `ride-offer-edit.html` (`(ngSubmit)="salvar()"`); testes em `ride-offer-edit.spec.ts`, bloco "CA2: salvar a edição" |
| CA2 (decisão): depois de salvar, volta para `/ofertas/<id>` com o aviso "Oferta atualizada." | atendido | `ride-offer-edit.ts` navega para `['/ofertas', id]` com `atualizada: 1`; `ride-offer-detail.ts` (`atualizada = input<string>()`); `ride-offer-detail.html` (`@if (atualizada())`); testes em `ride-offer-detail.spec.ts` ("US17 CA2: com ?atualizada=1…" e "…sem ?atualizada…") |
| CA2: os detalhes mostram os novos dados | atendido | A navegação de `/ofertas/7/editar` para `/ofertas/7` troca de rota, então o `rideOfferResolver` busca a oferta de novo. O teste dos detalhes confere Vagas e Observações vindas de `buscarPorId` junto com o aviso |
| CA2: a busca passa a mostrar a oferta atualizada | atendido | O PATCH grava no Supabase pelo `RideOfferService.atualizar` (Tarefa 3), e a busca lê do mesmo banco. Nada mais é preciso nesta tarefa |
| CA2: bairro, ponto e sentido não podem ser trocados | atendido | O corpo enviado tem só `departureTime`, `totalSeats` e `notes`. O trajeto segue só para leitura (Tarefa 5) |
| CA2 (decisão): vagas disponíveis = novo total | fora desta tarefa (já no service, Tarefa 3) | `apps/web/src/app/core/services/ride-offer.service.ts:85` |
| CA3 "não consigo salvar" com campo inválido, incluindo o submit por Enter | atendido (reforço coerente com CA3) | `ride-offer-edit.ts` tem `if (this.form.invalid) return;`; o teste "com campo inválido, o submit do formulário não chama o service" passa |
| CA10 (falha ao salvar), CA11 ("Salvando…"/envio duplo) | fora desta tarefa (Tarefa 7) | — |
| CA4 (Cancelar/descarte) | fora desta tarefa (Tarefa 8) | — |

Testes: rodei `npm test` pelo PowerShell com `C:` maiúsculo. Passaram 29 arquivos e 267 testes, sem falhas.

Os testes provam o que o plano pediu:
- `atualizar` é chamado uma vez, com o id e os valores digitados, e o horário convertido para ISO pelo mesmo caminho do código, então o teste vale em qualquer fuso.
- A URL final é `/ofertas/7?atualizada=1`.
- O aviso aparece com `?atualizada=1` e não aparece sem ele.

Não há escopo inflado: o código não traz estado de envio, nem tratamento de erro, nem botão Cancelar. A guarda contra formulário inválido em `salvar()` faz valer o "não consigo salvar" do CA3 também pelo Enter. Não é comportamento novo.

## Apontamentos

