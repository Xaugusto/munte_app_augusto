# Parecer de Código: Tarefa 2 (US17, CA8)

**Veredito:** APROVADO

Revisei o diff de `git diff 73266e5 -- apps` (alterações no índice, sem commit) contra c:\Users\Gabriel\Desktop\munte_app\docs\architecture.md. Rodei os testes e o lint pelo PowerShell com o drive em maiúsculo: os 27 arquivos de teste e os 233 testes passam, e o `eslint .` termina sem erros.

## Apontamentos (bloqueiam)
Nenhum.

Pontos que conferi e estão em ordem:
- **Camadas (Seção 4):** o resolver fica em `core/`, importa só `core/models` e `core/services`, e não importa nada de `features/` nem de `shared/`. O componente deixou de depender do `RideOfferService` e recebe a oferta já resolvida pelo input `oferta`, via `withComponentInputBinding()`. Ninguém chama o `HttpClient` direto.
- **Sintaxe (Seção 1 e ID19):** o resolver é funcional (`ResolveFn`) e usa `inject()`. O estado continua em signals, com `input.required` e `toSignal(toObservable(...))` (ID25). O template segue com `@if`. A volta de `RedirectCommand` dentro de um `ResolveFn<T>` é aceita pela API do Angular 18 em diante.
- **Erro engolido:** não há nenhum. O resolver não tem `catchError`, então uma falha da busca aparece como erro de navegação, sem sumir em silêncio. Isso é coerente com a decisão já registrada (erro de rede/500 fica fora de escopo e vira Issue de manutenção).
- **Abstração sem ganho:** o resolver não é indireção à toa. Ele substitui o `toSignal(switchMap(buscarPorId))` e o ramo "Oferta não encontrada." que existiam no componente, e o componente ficou mais simples: saíram o `filter` de oferta nula e o `RouterLink` que não era mais usado.
- **Testes:** o spec do resolver testa o contrato (o que ele devolve e para onde redireciona). O spec dos detalhes usa as rotas reais e confere a URL final e o `h1` da página não encontrada. Nenhum dos dois se prende a detalhe interno.

## Sugestões (não bloqueiam)
- **Estrutura de pastas desatualizada.** A Seção 4 do architecture.md lista `core/guards/`, `services/`, `interceptors/`, `config/` e `models/`, mas não `core/resolvers/`. O plano já prevê atualizar o ID19 no fechamento. Vale atualizar também essa árvore, para o documento não ficar diferente das pastas reais.
- **`@if` que nunca é falso.** Em `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.html:2`, o `@if (oferta(); as oferta)` não pode mais ser falso, porque o input agora é `required` e nunca chega nulo. Ele funciona só como apelido. Um `@let oferta = oferta();` deixaria isso explícito e evitaria que alguém lesse o bloco achando que ainda existe um estado de "sem oferta".
- **Fixture repetida.** A `RideOfferDetalhada` de exemplo, a mesma com `pickupPoint` "Igreja matriz", agora se repete em 5 specs: `ride-offer.resolver.spec.ts`, `ride-offer-detail.spec.ts`, `ride-offer-form.spec.ts`, `ride-offer.service.spec.ts` e `ride-search.spec.ts`. O diff acrescenta duas cópias. Se o model `RideOfferDetalhada` ganhar um campo obrigatório, todas as cópias quebram juntas. Uma fixture de teste compartilhada resolveria, mas seria refatoração fora desta tarefa.
- **Asserção não-nula no parâmetro.** `route.paramMap.get('id')!`, em `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\resolvers\ride-offer.resolver.ts:13`, só é seguro porque a rota é `ofertas/:id`. Se o resolver for reaproveitado numa rota sem `:id`, vai chamar `buscarPorId(null)` sem nenhum aviso. Hoje há uma única rota usando o resolver, então o risco é baixo.

## Observações fora do escopo deste diff
- **ID19 desatualizado.** O exemplo de resolver no ID19 (`rideResolver = () => inject(RideService).getById(inject(ActivatedRoute).snapshot.params['id'])`) está errado em relação à API: um resolver funcional deve ler o `route` que recebe como parâmetro, não injetar o `ActivatedRoute`. O plano já cobre essa correção no fechamento.
- **Issue de manutenção já prevista.** Sem tratamento de erro no resolver, um 500 ou uma falha de rede em `/ofertas/:id` cancela a navegação e o usuário não recebe nenhum aviso na tela. É a Issue de manutenção já registrada nas decisões.

Arquivos revisados:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\resolvers\ride-offer.resolver.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\resolvers\ride-offer.resolver.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-form\ride-offer-form.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.routes.ts
