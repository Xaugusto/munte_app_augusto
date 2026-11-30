# Parecer de Conformidade — Tarefa 4

**Veredito:** APROVADO

Testes: `npm test` rodado pelo PowerShell em `C:\Users\Gabriel\Desktop\munte_app\apps\web`. Resultado: 21 arquivos e 141 testes, todos passando. Os avisos `ExperimentalWarning: localStorage` aparecem, mas são ruído do Node e não derrubam nada.

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA1: o resultado mostra só os 3 pontos do bairro escolhido | atendido | `apps/web/src/app/features/passenger/ride-search/ride-search.ts:51-65` (`grupos` pega os `pickupPoints` do bairro do filtro). O teste em `ride-search.spec.ts` compara com `toEqual` exato uma lista de 3 pontos, todos do Centro. Os pontos da Vila Nova não aparecem. |
| CA1 (decisão): agrupado na ordem dos pontos | atendido | `ride-search.ts:59-60` ordena por `order`. No spec, os pontos do Centro estão fora de ordem de propósito (2, 3, 1), e o teste espera Praça, Igreja, Terminal. |
| CA1 (decisão): dentro de cada ponto, ofertas em ordem de horário, a mais cedo primeiro | atendido | A ordem vem do service (`_sort=departureTime`, Tarefa 3) e o `filter` em `ride-search.ts:63` a mantém. O teste mistura os pontos numa lista ordenada por horário e confere 07:15 antes de 08:00 e 07:00 antes de 07:30 em cada ponto. |
| CA1 (decisão): o cartão mostra o motorista pelo e-mail | atendido | `ride-offer-card.html:5` mostra `driverId`. Esse campo guarda o e-mail da sessão (`ride-offer.service.ts:20`, da US01), como diz o "Assume que". Testado em `ride-offer-card.spec.ts`. |
| CA1 (decisão): horário no formato "01/12 às 07:30" | atendido | `ride-offer-card.html:6-8` usa `date: "dd/MM 'às' HH:mm"`. O spec monta a data em hora local (`new Date(2026, 11, 1, 7, 30)`) e confere `01/12 às 07:30`. |
| CA1 (decisão): vagas livres "1 vaga" ou "3 vagas" | atendido | `ride-offer-card.ts:14-17`. Os dois testes do cartão conferem o singular e o plural, e o teste da tela confere também "2 vagas". |
| CA1 (decisão): ponto sem oferta mostra "Nenhuma carona neste ponto." | atendido | `ride-search.html:20-22` (`@empty`). No teste, o Terminal central vem com `cartoes: []` e `vazio: true`. Nos pontos com oferta, `vazio` é `false`. |
| CA1 (decisão): só ofertas "Disponível" com horário futuro | fora desta tarefa | Coberto na Tarefa 3, em `RideOfferService.buscar`. |
| CA2, CA6, CA7, CA8, CA9 | fora desta tarefa | Tarefas 5 a 9. O cartão ainda não emite `selecionada` (CA6), o que está correto para esta tarefa. |

## Escopo
- O diff toca exatamente os arquivos previstos no plano: `ride-offer-card.{ts,html,spec.ts}` (novos) e `ride-search.{ts,html,spec.ts}`.
- O cartão é um `<button type="button">` dentro de um `@defer`. As duas coisas seguem decisões técnicas escritas no plano (o cartão como botão e o ID9), não são escopo inflado.
- Os termos estão de acordo com o glossário do `docs/architecture.md` (`PickupPoint.label`/`order`, `RideOffer.driverId`/`pickupPointId`/`availableSeats`/`departureTime`).
- Fica uma observação, que não bloqueia. O `@loading { Carregando caronas… }` (`ride-search.html:25-27`) adianta o texto do CA9, que é da Tarefa 9, e nenhum teste da Tarefa 4 o cobre. Esse trecho está escrito no plano, na decisão ID9 (`@defer { …grupos… } @loading { Carregando caronas… }`), e por isso não é escopo inflado. Só que esse `@loading` só aparece enquanto o código do cartão é baixado, e não enquanto se espera a resposta do servidor. Quem garante o CA9 continua sendo a Tarefa 9, com o estado `carregando`.

## Apontamentos
(nenhum)

Arquivos revisados:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-offer-card\ride-offer-card.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-offer-card\ride-offer-card.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-offer-card\ride-offer-card.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts
