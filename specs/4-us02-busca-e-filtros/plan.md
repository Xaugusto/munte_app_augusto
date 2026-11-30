# Plano — Issue #4

## Decisões técnicas

**Rotas e casca (ID18)**
- A casca deixa de estar no `App` e vira uma **rota pai**. O novo componente `Shell` fica em `shared/components/shell/` e tem `<app-header />`, `<main>` com `<router-outlet />` e `<app-footer />`. O `app.routes.ts` passa a ter `{ path: '', component: Shell, children: [...] }`, com todas as rotas de hoje como filhas (o redirect `''` → `inicio`, com `pathMatch: 'full'`, vai junto). O template do `App` fica só com `<router-outlet />`.
- Rota filha nova: `caronas`, com `canActivate: [authGuard]` (CA10) e `loadComponent` da tela `RideSearch`.
- O `Header` ganha `{ rotulo: 'Buscar caronas', caminho: '/caronas' }` na lista que já existe (CA3). O link aparece sempre, pelo mesmo motivo do "Oferecer carona": `shared/` não importa `core/`.

**Telas (`features/passenger/`, standalone)**
- `ride-search/` (classe `RideSearch`) é a tela da busca e guarda o estado em signals:
  - `direction = signal<RideDirection>('outbound')` e `neighborhoodId = signal('')`, ligados ao filtro com `[(direction)]` e `[(neighborhoodId)]`.
  - `neighborhoods` vem de `toSignal(NeighborhoodService.listar())`.
  - `resultado` é um signal com 4 estados: `{ estado: 'sem-bairro' }`, `{ estado: 'carregando' }` (CA9), `{ estado: 'ok', ofertas }` e `{ estado: 'erro' }` (CA8). Ele nasce de `toSignal(toObservable(filtro).pipe(switchMap(...)))`, onde `filtro` é um `computed` com o sentido, o bairro e um contador `tentativa` para o "Tentar novamente". Trocar o filtro cancela a busca anterior (ID25).
  - `grupos = computed(...)` monta os 3 pontos do bairro (em ordem de `order`), cada um com as suas ofertas. `semResultado = computed(...)` vale quando o estado é `ok` e a lista está vazia (CA2, ID10).
- `ride-search-filter/` (classe `RideSearchFilter`) é o filtro, componente filho:
  - `neighborhoods = input.required<Neighborhood[]>()`.
  - `direction = model<RideDirection>('outbound')` e `neighborhoodId = model('')` (ID12): o filho edita o valor do pai.
  - No template, os rádios Ida/Volta e o `<select>` de bairro com "Selecione". Não usa Reactive Forms, porque não há regra de validação, só escolha.
- `ride-offer-card/` (classe `RideOfferCard`) é o cartão de uma oferta, componente filho:
  - `oferta = input.required<RideOffer>()` e `selecionada = output<string>()`, que emite o `id` (ID14).
  - Mostra o e-mail do motorista, o horário com o `DatePipe` (`dd/MM 'às' HH:mm`, como na tela de detalhes) e as vagas livres ("1 vaga" / "N vagas").
  - É um `<button type="button">`, para ser alcançável pelo teclado.
- **`@defer` (ID9):** o bloco de resultados com os cartões fica num `@defer`, e o `RideOfferCard` só é baixado quando aparece o primeiro resultado. Fica assim: `@if (neighborhoodId()) { @defer { …grupos… } @loading { Carregando caronas… } } @else { Escolha um bairro para ver as caronas. }`. O texto do CA4 fica no `@else`, e não no `@placeholder`, porque o `@defer` não volta ao placeholder depois de carregado, e o "Limpar filtro" precisa voltar ao CA4. Nos testes, o comportamento do bloco é controlado com `DeferBlockBehavior` do `TestBed`.

**Dados (json-server, sem mudar o `db.json`)**
- Tipo novo `FiltroBusca = { direction: RideDirection; neighborhoodId: string }` em `core/models/ride-offer.ts`.
- `RideOfferService.buscar(filtro)` faz `GET /rideOffers?direction=…&neighborhoodId=…&status=available&_sort=departureTime&_order=asc`. O filtro, o status e a ordem já foram conferidos contra o json-server 0.17. O "horário que ainda não passou" é tirado no service, comparando com `Date.now()`, e é testável com relógio simulado. A tela não decide o que é uma oferta válida para a busca.
- Falha de rede: `buscar` e `NeighborhoodService.listar` convertem `status 0` em `FalhaDeRedeError` (CA8). Para não criar uma **terceira** cópia da regra (#36), a Tarefa 8 cria o operador `converterFalhaDeRede()` em `core/services/falha-de-rede.ts`, usado só pelo código novo. A migração do `AuthService` e do `criar` fica com a #36.
- `FiltroBuscaService` (`core/services/`, `providedIn: 'root'`) guarda o último filtro no `localStorage` com a chave `munte.filtroBusca`, no mesmo padrão da `munte.sessao`. Ele expõe `ler(): FiltroBusca | null`, `lembrar(filtro)` e `esquecer()`. No `RideSearch`, um `effect()` chama `lembrar` sempre que o filtro muda com um bairro escolhido (ID13). "Limpar filtro" chama `esquecer`.

**Documentação a atualizar no fechamento**
- `docs/architecture.md`:
  - Seção 4: `features/passenger/` em uso e `shared/components/shell/`.
  - ID18: alinhar ao `Shell` como rota pai, em vez do `loadChildren` de exemplo.
  - Seção 8: a chave `munte.filtroBusca` no `localStorage`.

## Tarefas

- [x] **Tarefa 1 — fazer da casca a rota pai das telas**
  - Cobre: passo técnico (ID18) que destrava a tela da busca dentro da casca; não muda nenhum comportamento visível.
  - Teste primeiro: `shell.spec.ts` prova, com as rotas reais, que `/entrar` e `/inicio` (com sessão) aparecem dentro do `<main>` da casca, com o Header e o Footer em volta, e que a casca é a rota pai dessas telas. Falha antes porque não existe `Shell` nem rota pai. As suítes que já existem continuam verdes.
  - Arquivos previstos: `shared/components/shell/shell.{ts,html,spec.ts}`, `app.{ts,html}`, `app.routes.ts`; specs existentes que contam elementos da tela, se a casca entrar no que elas renderizam.

- [x] **Tarefa 2 — abrir a busca pelo link "Buscar caronas", só com sessão**
  - Cobre: CA3, CA4, CA10
  - Teste primeiro:
    - `header.spec.ts` prova o link "Buscar caronas" para `/caronas`, na barra e na gaveta.
    - `ride-search.spec.ts` prova, com as rotas reais, que sem sessão `/caronas` termina em `/entrar`; e que, com sessão, a tela mostra o filtro com "Ida" marcado, os bairros do service, o bairro em "Selecione", o texto "Escolha um bairro para ver as caronas." e nenhuma oferta.
    - `ride-search-filter.spec.ts` prova que escolher "Volta" ou um bairro atualiza o valor ligado pelo pai (`model()`).
    - Falha antes porque a rota, as telas e o link não existem.
  - Arquivos previstos: `shared/components/header/header.{ts,spec.ts}`, `features/passenger/ride-search/ride-search.{ts,html,spec.ts}`, `features/passenger/ride-search-filter/ride-search-filter.{ts,html,spec.ts}`, `app.routes.ts`

- [x] **Tarefa 3 — buscar no servidor as ofertas do filtro escolhido**
  - Cobre: CA5 e a parte de dados do CA1 (só "Disponível", com horário futuro)
  - Teste primeiro:
    - `ride-offer.service.spec.ts` prova que `buscar` faz o `GET /rideOffers` com sentido, bairro, `status=available` e a ordem por horário, e que, com relógio simulado, uma oferta de horário já passado não volta.
    - `ride-search.spec.ts` prova que escolher um bairro chama `buscar` com o filtro, e que trocar o sentido ou o bairro chama de novo com o filtro novo, sem botão de confirmar.
    - Falha antes porque `buscar` não existe e a tela não busca nada.
  - Arquivos previstos: `core/models/ride-offer.ts`, `core/services/ride-offer.service.{ts,spec.ts}`, `features/passenger/ride-search/ride-search.{ts,spec.ts}`

- [x] **Tarefa 4 — mostrar o resultado agrupado pelos 3 pontos, em cartões**
  - Cobre: CA1
  - Teste primeiro:
    - `ride-offer-card.spec.ts` prova que o cartão mostra o e-mail do motorista, o horário no formato "01/12 às 07:30" (montado em hora local) e "1 vaga" ou "3 vagas".
    - `ride-search.spec.ts` prova que, num bairro com ofertas, aparecem os 3 pontos na ordem, cada um com os seus cartões em ordem de horário, e que um ponto sem oferta mostra "Nenhuma carona neste ponto.".
    - Falha antes porque não há cartão nem agrupamento.
  - Arquivos previstos: `features/passenger/ride-offer-card/ride-offer-card.{ts,html,spec.ts}`, `features/passenger/ride-search/ride-search.{ts,html,spec.ts}`

- [x] **Tarefa 5 — avisar "Nenhuma carona encontrada", com os atalhos**
  - Cobre: CA2
  - Teste primeiro: `ride-search.spec.ts` prova que, num bairro sem ofertas no sentido escolhido, aparece só "Nenhuma carona encontrada" (sem os 3 pontos); que "Ver a Volta" troca para Volta, mantendo o bairro, e busca de novo, e que em Volta o atalho vira "Ver a Ida"; e que "Limpar filtro" volta ao estado do CA4. Falha antes porque a lista vazia não é tratada.
  - Arquivos previstos: `features/passenger/ride-search/ride-search.{ts,html,spec.ts}`

- [x] **Tarefa 6 — abrir os detalhes da oferta pelo cartão**
  - Cobre: CA6
  - Teste primeiro: `ride-offer-card.spec.ts` prova que tocar no cartão emite `selecionada` com o `id` da oferta; `ride-search.spec.ts` prova, com as rotas reais, que tocar num cartão leva a `/ofertas/<id>`. Falha antes porque o cartão não avisa o clique.
  - Arquivos previstos: `features/passenger/ride-offer-card/ride-offer-card.{ts,html,spec.ts}`, `features/passenger/ride-search/ride-search.{ts,html,spec.ts}`

- [x] **Tarefa 7 — lembrar o último filtro neste navegador**
  - Cobre: CA7
  - Teste primeiro:
    - `filtro-busca.service.spec.ts` prova que `lembrar` grava e `ler` devolve o filtro, e que `esquecer` apaga.
    - `ride-search.spec.ts` prova que, com um filtro lembrado, a tela abre com aquele sentido e bairro marcados e já busca; que escolher um filtro novo o lembra; que "Limpar filtro" apaga a lembrança; e que um bairro lembrado que não existe mais abre como no CA4.
    - Falha antes porque nada é lembrado.
  - Arquivos previstos: `core/services/filtro-busca.service.{ts,spec.ts}`, `features/passenger/ride-search/ride-search.{ts,spec.ts}`

- [x] **Tarefa 8 — avisar quando o servidor não responde, mantendo o filtro**
  - Cobre: CA8
  - Teste primeiro:
    - `falha-de-rede.spec.ts` prova que o operador troca `status 0` por `FalhaDeRedeError` e deixa os outros erros passarem.
    - `ride-offer.service.spec.ts` e `neighborhood.service.spec.ts` provam a conversão em `buscar` e `listar`.
    - `ride-search.spec.ts` prova que, com o service falhando, aparece "Não foi possível carregar as caronas. Verifique sua conexão e tente novamente.", o filtro continua marcado e "Tentar novamente" busca de novo.
    - Falha antes porque a falha não é tratada.
  - Arquivos previstos: `core/services/falha-de-rede.{ts,spec.ts}`, `core/services/ride-offer.service.{ts,spec.ts}`, `core/services/neighborhood.service.{ts,spec.ts}`, `features/passenger/ride-search/ride-search.{ts,html,spec.ts}`

- [x] **Tarefa 9 — mostrar "Carregando caronas…" enquanto o servidor não responde**
  - Cobre: CA9
  - Teste primeiro: `ride-search.spec.ts` prova que, com a busca pendente (um `Subject` que ainda não emitiu), aparece "Carregando caronas…" e não aparece "Nenhuma carona encontrada"; e que, quando a resposta chega, o aviso some. Falha antes porque a espera não tem estado próprio.
  - Arquivos previstos: `features/passenger/ride-search/ride-search.{ts,html,spec.ts}`

- [x] **Tarefa 10 — mostrar "Carregando caronas…" também enquanto os bairros não chegam**
  - Cobre: CA9 (a espera pela lista de bairros), junto com CA7. Nasce da pendência 1 da auditoria final (`reviews/auditoria-final-r1.md`).
  - Teste primeiro: `ride-search.spec.ts` prova que, com `listar` pendente (um `Subject` que ainda não emitiu), aparece "Carregando caronas…" e não aparece "Escolha um bairro para ver as caronas.", com e sem filtro lembrado. Prova também que, quando a lista chega, o aviso some: sem lembrança, a tela fica como no CA4; com lembrança, o sentido e o bairro lembrados aparecem marcados e a busca é feita. Falha antes porque, enquanto os bairros não chegam, a tela cai no texto do CA4.
  - Arquivos previstos: `features/passenger/ride-search/ride-search.{ts,html,spec.ts}`

## Critérios sem tarefa

