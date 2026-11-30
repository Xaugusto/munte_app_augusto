# Parecer de Código: Tarefa 3

**Veredito:** APROVADO

Testes: 20 arquivos e 137 testes passando (`npm test`, pelo PowerShell com `C:`). Lint: `eslint .` limpo, sem nenhum aviso.

## Apontamentos (bloqueiam)

Nenhum.

Conferi o diff contra o `docs/architecture.md`:
- **Data Layer Rule (Seção 1 e Seção 8):** o componente não toca no `HttpClient`. O `GET /rideOffers` mora em `core/services/ride-offer.service.ts:55-69`, e a regra do "horário futuro" fica no service, como o plano pede.
- **`API_URL`:** vem de `core/config`. Não há URL de ambiente escrita no código.
- **Signals, `computed()`, `inject()`, `@if/@else` (ID6, ID10, ID15):** respeitados.
- **`toSignal(toObservable(...).pipe(switchMap(...)))` (ID25):** é o padrão declarado no plano.
- **Regra de dependência (Seção 4):** `features/passenger` importa só `core/*`.
- **Glossário (Seção 5):** `FiltroBusca` usa `direction` e `neighborhoodId` conforme o glossário e foi para `core/models/ride-offer.ts`, como o plano prevê.
- **Testes:** não estão presos a detalhe de implementação. O spec do service confere o contrato HTTP (método, URL e query params, que são o contrato do json-server). O spec da tela troca o `RideOfferService` por um dublê, ou seja, corta na fronteira de camada, e confere só os argumentos de `buscar`. Ele age pelo DOM, nos rádios e no `<select>`, e não chama métodos internos.
- **Toque combinado no HTML:** `ride-search.html:12-15`, com o `@if` vazio e o texto do CA4 no `@else`. Bate com o que foi autorizado.

## Sugestões (não bloqueiam)

- **A mesma regra de "horário futuro" em dois lugares.** `core/services/ride-offer.service.ts:67` usa `Date.parse(oferta.departureTime) > Date.now()`. `features/driver/ride-offer-form/horario-futuro.validator.ts:8` usa `new Date(valor).getTime() > Date.now()`. A semântica é a mesma ("agora já não vale", maior estrito). Não reprovo porque a regra de dependência proíbe `core/` de importar `features/`, e as duas são uma linha só em contextos diferentes (validar uma oferta nova e filtrar a busca). Se a definição de "futuro" mudar (uma margem de minutos, por exemplo), as duas precisam mudar juntas. Um predicado em `core/` usado pelos dois resolveria. Vale avaliar numa manutenção.
- **Cast em `ride-search.ts:38`:** `{ initialValue: { estado: 'sem-bairro' } as ResultadoBusca }`. O `as` silencia o compilador: se o tipo `ResultadoBusca` mudar, o cast pode esconder um valor inicial inválido. Tipar a constante (`const SEM_BAIRRO: ResultadoBusca = { estado: 'sem-bairro' }`) ou usar os genéricos do `toSignal` mantém a checagem.
- **`ride-search.spec.ts:34`:** `let buscar: ReturnType<typeof vi.fn>` perde a assinatura de `buscar`. Algo como `Mock<RideOfferService['buscar']>` faria o dublê quebrar na compilação se a assinatura do service mudar.
- **Checagem fraca do "sem botão de confirmar":** `ride-search.spec.ts`, no teste "sem bairro não busca...", usa `expect(raiz.querySelector('button[type="submit"]')).toBeNull()`. Um botão "Buscar" sem `type="submit"` passaria. O que realmente prova o CA5 é o `buscar` ser chamado na troca sem clique, e isso o teste já confere. A asserção extra só é redundante e pouco confiável.
- **`@if (neighborhoodId()) { }` vazio (`ride-search.html:12-13`):** foi combinado e vai ser preenchido na Tarefa 4. Só registro que não pode chegar assim ao PR.

## Observações fora do escopo deste diff

- **Falha de rede na busca (fica para a Tarefa 8).** Hoje, se `rideOfferService.buscar` der erro, o stream de `resultado` (`ride-search.ts:36-39`) termina com erro. O `toSignal` guarda esse erro e só lança quando alguém lê o signal, e ninguém lê ainda. Na prática: a falha não aparece para ninguém e as trocas de filtro seguintes não buscam mais. Não reprovo porque o CA8 e o estado `erro` são da Tarefa 8, que precisa tratar o erro dentro do `switchMap` (um `catchError` por busca) para o stream sobreviver ao "Tentar novamente".
- **A #36 continua aberta:** a conversão de `status 0` em `FalhaDeRedeError` está repetida em `ride-offer.service.ts:29-33` e no `AuthService`. Não foi tocada aqui. O plano já manda o código novo usar o operador da Tarefa 8.

Arquivos revisados:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\models\ride-offer.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\ride-offer.service.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\ride-offer.service.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts
