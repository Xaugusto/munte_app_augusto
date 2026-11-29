# Parecer de Código — Tarefa 4

**Veredito:** APONTAMENTOS

O diff foi lido inteiro (`git diff 22e7c27406f00c0ae25ecf06893df520880091ce`). `npm test` passou (21 arquivos, 141 testes) e `npm run lint` não acusou nada. A arquitetura está certa: `input.required`, `computed`, `@for` com `track` e `@empty`, `@if`/`@defer`, `inject()`, nenhum `HttpClient` no componente, as dependências só vão de `features` para `core` e o componente não declara `standalone: true`.

## Apontamentos (bloqueiam)

1. **Os testes leem o texto do cartão pela estrutura interna do DOM, e a busca depende do layout do componente filho.** Pontos:
   - `apps/web/src/app/features/passenger/ride-offer-card/ride-offer-card.spec.ts:39-43`: a função `texto()` monta o texto com `Array.from(cartao.children).map(pedaco => pedaco.textContent?.trim()).join(' ')`.
   - `apps/web/src/app/features/passenger/ride-search/ride-search.spec.ts:208-213`: a mesma lógica foi copiada e aplicada a `app-ride-offer-card button`.
   - `apps/web/src/app/features/passenger/ride-search/ride-search.spec.ts:204`: `titulo.parentElement!` supõe que o `<h2>` é filho direto da `<section>` do grupo.

   Regra violada: o `revisor-codigo.md` reprova "teste acoplado a detalhe de implementação, que quebra em qualquer refatoração". O `architecture.md` (Seção 3) declara `@testing-library/angular`, que consulta pelo que o usuário vê, não pela árvore de elementos.

   Prejuízo concreto: o teste depende de cada informação ser um filho direto do `<button>`. Três casos quebram as duas suítes sem que o comportamento mude:
   - um ícone ou um badge novo dentro do cartão. O `seatBadge` está previsto no ID8, e um `<svg>` tem `textContent` vazio, o que gera espaço duplo no `join`;
   - horário e vagas agrupados numa `<div>`;
   - um wrapper em volta do `<h2>`.

   O pior é o `ride-search.spec.ts`, que prova agrupamento e ordem do CA1 e mesmo assim quebraria por uma mudança visual só no cartão. A Tarefa 6 vai mexer no cartão, então o risco é imediato. Saída possível: comparar o `textContent` com espaços normalizados, ou consultar por texto e papel em vez de por `children`/`parentElement`.

## Sugestões (não bloqueiam)

- **Comentário do `@defer` impreciso.** Em `apps/web/src/app/features/passenger/ride-search/ride-search.html:13` está escrito "O código do cartão só é baixado quando há resultado para mostrar". Sem gatilho, o `@defer` usa `on idle`, então o código é baixado assim que o `@if (neighborhoodId())` entra, haja resultado ou não. O texto do plano ("quando aparece o primeiro resultado") tem o mesmo desvio, então vale levar ao revisor de conformidade. Se a intenção é a do comentário, o certo seria um gatilho `when` ligado ao resultado. Se não é, falta corrigir o comentário.
- **Mesmo texto para dois estados de espera.** O `@loading` do `@defer` (`ride-search.html:25-27`) usa "Carregando caronas…", o mesmo texto que a Tarefa 9 vai usar para a busca pendente (CA9). São esperas diferentes (download do código e resposta do servidor) com a mesma mensagem. Na Tarefa 9, um teste que procure esse texto pode passar pelo motivo errado se o bloco `@defer` ficar em `Loading`. Também não há `@placeholder` nem `minimum`/`after` no `@loading`, então pode haver tela vazia ou piscada entre escolher o bairro e o idle.
- **`grupos` mistura duas fontes que podem não bater.** Em `apps/web/src/app/features/passenger/ride-search/ride-search.ts:51-65`, os pontos saem do `neighborhoodId()` atual e as ofertas saem do último `resultado`. Com HTTP real, depois de trocar de bairro ou de sentido e antes da resposta chegar, a tela mostra os pontos novos com as ofertas antigas. Na troca de bairro aparecem os 3 "Nenhuma carona neste ponto." por engano; na troca de sentido aparecem ofertas do outro sentido. O estado `carregando` da Tarefa 9 deve fechar essa janela. Uma alternativa mais robusta é o estado `ok` carregar o `neighborhoodId` que gerou as ofertas.
- **Formato de data repetido.** `"dd/MM 'às' HH:mm"` em `apps/web/src/app/features/passenger/ride-offer-card/ride-offer-card.html:7` é o mesmo de `apps/web/src/app/features/driver/ride-offer-detail/ride-offer-detail.html:33`. O plano pediu isso ("como na tela de detalhes"), mas já são duas cópias. O ID8 prevê pipes próprios em `shared/pipes/` e a pasta ainda não existe. Candidato a pipe quando aparecer a terceira cópia.
- **Fábricas `oferta(...)` parecidas nos dois specs** (`ride-offer-card.spec.ts:8-23`, `ride-search.spec.ts:36-56`). Repetição tolerável em teste; só registro.
- **Busca do bairro por id repetida.** `neighborhoods().find(n => n.id === …)?.pickupPoints ?? []` aparece em `ride-search.ts:56-58` e em `apps/web/src/app/features/driver/ride-offer-form/ride-offer-form.ts:52-56`. É curta demais para justificar uma abstração agora, mas vale acompanhar.

## Observações fora do escopo deste diff

- A ordem por `order` dos pontos fica no componente (`ride-search.ts:60`). Se a ordem vier sempre do servidor, a regra caberia no `NeighborhoodService.listar()` (por exemplo, `_sort=order` no `_embed`), e o formulário do motorista (`ride-offer-form.ts:52`), que hoje não ordena, também ganharia. É candidata a Issue de manutenção, se confirmado que o formulário deveria mostrar os pontos em ordem.
