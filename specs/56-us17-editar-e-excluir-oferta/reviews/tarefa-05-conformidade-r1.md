# Parecer de Conformidade: Tarefa 5

**Veredito:** APROVADO

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA2, decisão da equipe: "Editar" abre uma tela própria em `/ofertas/<id>/editar` | atendido | `apps/web/src/app/app.routes.ts` (rota `ofertas/:id/editar` antes de `ofertas/:id`, com `authGuard` e `rideOfferResolver`) |
| CA2: sentido, bairro e ponto aparecem só para leitura e não podem ser trocados | atendido | `ride-offer-edit.html:9-22` (`<dl>`, sem campo); `ride-offer-edit.ts:28-39` (o form tem só `departureTime`, `seats` e `notes`); spec "mostra sentido, bairro e ponto só como texto" e "oferta de volta mostra Volta" |
| CA2: horário, vagas e observações já preenchidos com os valores atuais | atendido | `ride-offer-edit.ts:50-57` (`setValue` no `ngOnInit`; o horário vai de ISO para o texto local `AAAA-MM-DDTHH:mm`); a spec confere `2026-12-01T07:30`, `3` e `Espero 5 minutos` |
| CA3: as mesmas regras e mensagens da US01 ("preenchimento obrigatório", "mínimo 1 vaga", "máximo 4 vagas", "precisa ser no futuro", "máximo 200 caracteres") | atendido | `ride-offer-edit.ts:28-48` (mesmos validadores e o mesmo mapa de mensagens do `ride-offer-form.ts`, com `horarioFuturo` importado de `ride-offer-form/`); spec `it.each` com 5 valores aceitos e 7 recusados, nos limites (1/4, 0/5, 200/201, 12:00/12:01) |
| CA3, decisão da equipe (CA9 da US01): nenhuma mensagem antes de tocar no campo, a mensagem aparece ao sair dele, e "Salvar" fica desligado enquanto houver campo inválido | atendido | `ride-offer-edit.html` (`invalid && touched`, `[disabled]="form.invalid"`); a spec confere a ausência de mensagem antes do blur, a mensagem exata depois dele, `aria-invalid` e o botão desligado nos dois momentos |
| Sem sessão, a edição leva à tela Entrar (`authGuard`, decisão do plano) | atendido | spec "sem sessão, abrir /ofertas/<id>/editar leva à tela Entrar" |
| CA2: gravar, "Oferta atualizada." e as vagas disponíveis iguais ao total | fora desta tarefa (Tarefa 6) | — |
| CA4: "Cancelar", descarte e `canDeactivate` | fora desta tarefa (Tarefa 8) | — |
| CA10 e CA11: falha ao salvar, `enviando` e "Salvando…" | fora desta tarefa (Tarefa 7) | — |
| CA8 na rota de edição (oferta inexistente vai para a página não encontrada) | coberto pelo resolver da Tarefa 2, que esta tarefa só reaproveita | `app.routes.ts` (`resolve: { oferta: rideOfferResolver }`) |

Testes rodados pelo PowerShell com `C:` maiúsculo: 28 arquivos e 257 testes, todos passando, inclusive `ride-offer-edit.spec.ts`. Os testes passam pela rota real, `routes` com `withComponentInputBinding()`, e só simulam o `RideOfferService` e o `AuthService`. A asserção recai sobre o DOM renderizado, não sobre o simulado.

Escopo: nada além do pedido pela tarefa. Ainda não há `(ngSubmit)`, signals de envio, "Cancelar" nem `canDeactivate`, o que respeita os limites do despacho. O botão `type="submit"` sem tratador é inofensivo, porque o `FormGroupDirective` impede o envio nativo, e quem o liga é a Tarefa 6.

## Apontamentos

