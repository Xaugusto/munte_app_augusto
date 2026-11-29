# Parecer de Conformidade: Tarefa 3

**Veredito:** APROVADO

Testes: rodei `npm test` pelo PowerShell com `C:` maiúsculo. Passaram 20 arquivos e 137 testes, todos verdes. Os avisos `ExperimentalWarning: localStorage` do Node não são falhas.

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA5: escolher um bairro dispara a busca na hora, sem botão de confirmar | atendido | `apps/web/src/app/features/passenger/ride-search/ride-search.ts:29-48` (`filtro` computed, depois `toObservable`, depois `switchMap`); teste em `ride-search.spec.ts:137` (sem bairro, `buscar` não é chamado; depois de `change` no `<select>`, é chamado uma vez com `{ direction: 'outbound', neighborhoodId: '1' }`; não existe `button[type="submit"]`) |
| CA5: trocar o sentido ou o bairro busca de novo com o filtro novo | atendido | `ride-search.spec.ts:148` (clique no rádio "Volta" faz a 2a chamada com `return/1`; trocar para "Vila Nova" faz a 3a com `return/2`, verificando `toHaveBeenCalledTimes` e `toHaveBeenLastCalledWith`) |
| CA1 (dados): sentido e bairro do filtro, só "Disponível", em ordem de horário | atendido | `apps/web/src/app/core/services/ride-offer.service.ts:55-68` (`GET /rideOffers` com `direction`, `neighborhoodId`, `status=available`, `_sort=departureTime`, `_order=asc`); teste em `ride-offer.service.spec.ts:113` confere cada parâmetro e o método GET |
| CA1 (dados): só ofertas com horário que ainda não passou | atendido | `ride-offer.service.ts:67` (`Date.parse(departureTime) > Date.now()`, filtrado no service e não na tela, como manda o plano); teste em `ride-offer.service.spec.ts:129`, com relógio simulado (`vi.setSystemTime`), mostra que a oferta passada e a de "agora" saem, e as futuras ficam na ordem do servidor |
| CA4: o texto "Escolha um bairro para ver as caronas." só aparece sem bairro (ajuste autorizado) | atendido | `apps/web/src/app/features/passenger/ride-search/ride-search.html:12-15` (`@if (neighborhoodId()) { } @else { ... }`, a estrutura do plano); o teste de CA4 existente (`ride-search.spec.ts:72`) continua verde, e `ride-search.spec.ts:137` prova que o texto some depois de escolher o bairro |
| Tipo `FiltroBusca` previsto no plano | atendido | `apps/web/src/app/core/models/ride-offer.ts` (`{ direction: RideDirection; neighborhoodId: string }`) |
| Glossário (`docs/architecture.md` seção 5) | atendido | os campos `direction`, `neighborhoodId`, `status: 'available'` e `departureTime` são os mesmos da entidade `RideOffer` do glossário |
| CA1 (exibição: agrupamento, cartões, "Nenhuma carona neste ponto."), CA2, CA6, CA7, CA8, CA9 | fora desta tarefa | Tarefas 4 a 9 do plano |

## Escopo
- Os arquivos tocados são exatamente os previstos: `core/models/ride-offer.ts`, `core/services/ride-offer.service.{ts,spec.ts}` e `features/passenger/ride-search/ride-search.{ts,spec.ts}`. O único extra é `ride-search.html`, que é o ajuste do CA4 autorizado pelo usuário e segue a estrutura `@if/@else` já desenhada no plano (ID9).
- Não há comportamento além do pedido. `ResultadoBusca` tem só os estados `sem-bairro` e `ok`, sem antecipar `carregando` (Tarefa 9) nem `erro` (Tarefa 8). O signal `resultado` ainda não aparece na tela, e a exibição fica com a Tarefa 4, como o plano prevê. O bloco `@if` vazio é só a casca para essa tarefa.
- Não há tratamento de falha de rede em `buscar`. Isso está correto: é da Tarefa 8 (CA8, abandono "o servidor cai").

## Apontamentos

(nenhum)

Observação que não bloqueia: o teste em `ride-offer.service.spec.ts:129` decide que uma oferta com horário exatamente igual a "agora" não volta (comparação estrita `>`). A spec diz "horário que ainda não passou", o que deixa esse empate ambíguo. A escolha é razoável e está declarada no nome do teste. Se o usuário quiser outra leitura, é decisão dele.
