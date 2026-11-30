# Parecer de Código — Tarefa 6

**Veredito:** APROVADO

Não encontrei nada que bloqueie. A suíte passou inteira: 21 arquivos e 146 testes. O `npm run lint` (eslint .) não acusou nenhum erro. Rodei os dois pelo PowerShell, com `C:` maiúsculo.

Como medi o diff contra o `docs/architecture.md`:
- **ID14 (`input()` / `output()` tipados):** `RideOfferCard` declara `readonly selecionada = output<string>()` (`apps/web/src/app/features/passenger/ride-offer-card/ride-offer-card.ts:14`). O template emite com `(click)="selecionada.emit(oferta().id)"` (`ride-offer-card.html:3`). Não aparece `@Output` nem `EventEmitter`.
- **ID15 (`inject()`):** `RideSearch` recebe o `Router` com `inject(Router)` (`ride-search.ts:28`), sem construtor.
- **ID11 (event binding):** `(selecionada)="abrirOferta($event)"` (`ride-search.html:44`), dentro do `@for ... track oferta.id`, que já existia (ID7).
- **Data Layer Rule e regra de dependência:** o cartão não navega nem fala com o servidor, só avisa o pai. A navegação fica na tela (`ride-search.ts:92-95`). Os imports vão de `features/` para `core/` e para o `@angular/router`, sem violar a seção 4.
- **Coerência com o repo:** `void this.router.navigate(['/ofertas', id])` segue o padrão que já existe em `features/driver/ride-offer-form/ride-offer-form.ts:123`. Não há regra duplicada nem abstração nova.
- **Testes:** `ride-offer-card.spec.ts:71-79` assina o `output` pela API pública (`selecionada.subscribe`) e dispara o clique no DOM. `ride-search.spec.ts:360-381` usa as rotas reais (`provideRouter(routes, withComponentInputBinding())`) e confere a URL final `/ofertas/13`. Nos dois testes, o comportamento é provado sem espiar campo privado.

## Apontamentos (bloqueiam)
Nenhum.

## Sugestões (não bloqueiam)
- **O teste da busca vai fundo na tela de detalhes** (`ride-search.spec.ts:376-378`). Ele confere `buscarPorId('13')` e os textos `'Oferta de carona'` e `'Igreja matriz'`, que pertencem à tela da US01. Essa tela já tem provas próprias em `features/driver/ride-offer-detail/ride-offer-detail.spec.ts:61`. O risco concreto: se alguém mudar o título da tela de detalhes, este teste da busca quebra sem que a busca tenha mudado. Para o CA6, bastaria a URL, a presença de `app-ride-offer-detail` e a ausência de `app-ride-search`. Deixo como sugestão porque o plano pede "com as rotas reais" e a tela de detalhes precisa do `buscarPorId` de qualquer jeito.
- **O dublê de `buscarPorId` não tem tipo** (`ride-search.spec.ts:70` e `74-80`). Ele é `ReturnType<typeof vi.fn>` e devolve um objeto literal. Se o contrato de `RideOfferDetalhada` (`core/models/ride-offer.ts:36`) mudar, o dublê fica desatualizado sem o compilador avisar. Tipar com `vi.fn<RideOfferService['buscarPorId']>(...)` resolveria. O mesmo vale para o `buscar`, que já existia.

## Observações fora do escopo deste diff
- A tela de detalhes `RideOfferDetail` fica em `features/driver/ride-offer-detail/`, mas agora o passageiro também chega a ela pela busca. Hoje isso não viola a regra de dependência, porque o acesso é só por rota, sem import entre features. Mas a seção 4 do `architecture.md` reserva `features/shared/` para o que é usado pelo motorista e pelo passageiro, e diz que `passenger/` contém o "detalhe oferta". Pode valer uma Issue de manutenção para decidir onde a tela mora, ou para registrar no `architecture.md` que ela continua em `driver/`.
