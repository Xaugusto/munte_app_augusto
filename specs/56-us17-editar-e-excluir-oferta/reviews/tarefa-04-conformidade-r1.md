# Parecer de Conformidade — Tarefa 4

**Veredito:** APROVADO

A Tarefa 4 atende ao que a spec pede para ela. Não encontrei nenhum apontamento.

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA1: o dono de uma oferta futura vê "Editar" e "Excluir" nos detalhes. "Dono" quer dizer que o e-mail da sessão é igual ao e-mail de quem publicou | atendido | `apps/web/src/app/features/driver/ride-offer-detail/ride-offer-detail.ts:42-46` (`podeAlterar` compara `sessao()?.email === oferta().driverId`), `ride-offer-detail.html:66-85` |
| CA1: "Editar" abre `/ofertas/<id>/editar` (decisão do CA2) | atendido | `ride-offer-detail.html:69`. O teste confere `href === '/ofertas/7/editar'` (`ride-offer-detail.spec.ts`, primeiro teste do bloco "US17: ações") |
| CA1: quem não publicou a oferta não vê as ações | atendido | teste "quem não publicou..." usa a sessão `ciclano@...`, confirma que os detalhes carregaram (`Sentido` = Ida) e que nem "Editar" nem "Excluir" aparecem |
| CA7 (na tela): na oferta cujo horário já passou, "Editar" e "Excluir" não aparecem, nem para o dono | atendido | `ride-offer-detail.ts:45` (`Date.parse(departureTime) > Date.now()`). O teste usa um relógio simulado em 01/12 às 07:31, um minuto depois da saída da oferta (07:30) |
| CA5, CA10 (excluir) e CA12: o que "Excluir" faz | fora desta tarefa | Tarefas 9 e 10. Por enquanto o botão é só `type="button"`, sem ação, como o plano prevê |
| Rota `ofertas/:id/editar` | fora desta tarefa | Tarefa 5. O link aponta para ela, mas a rota ainda não existe |
| CA7 no banco e CA6 | fora desta tarefa | Tarefa 3, já commitada |

## Apontamentos

## Observações (não são apontamentos)
- **Testes:** rodei `npm test` pelo PowerShell com `C:` maiúsculo. Passaram 27 arquivos e 240 testes. O relógio simulado afeta só `Date` (`toFake: ['Date']`) e volta ao normal no `afterEach`.
- **Escopo:** o diff mexe apenas nos três arquivos previstos (`ride-offer-detail.{ts,html,spec.ts}`) e não faz nada que a spec não peça.
- **Termos:** os rótulos "Editar" e "Excluir" e o uso do `driverId` como e-mail de quem publicou (Seção 6.1) seguem a spec e o plano.
- **Tela aberta enquanto o horário passa:** `podeAlterar` só lê `Date.now()` quando a tela é montada, então as ações não somem sozinhas se o horário passar com a tela aberta. A seção "Abandono no meio" da spec já cobre esse caso: o banco recusa e aparece a mensagem de falha do CA10, que é das Tarefas 3, 7 e 10. Não é falha desta tarefa.
