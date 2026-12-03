# Plano — Issue #56

## Decisões técnicas

**Banco (`supabase/schema.sql`, Seção 6.1 do `architecture.md`)**
- As políticas de UPDATE e DELETE de `ride_offers` passam a exigir, além de `driver_id = auth.uid()`, que `departure_time > now()` (CA7 no banco, RN16). O SELECT e o INSERT não mudam. A equipe roda o `schema.sql` de novo no SQL Editor (é idempotente).
- Com o RLS, um PATCH ou DELETE que não pode tocar na linha **não dá erro**: o PostgREST devolve `[]` (nenhuma linha afetada). O service trata `[]` como recusa.

**Service (`core/services/ride-offer.service.ts`)**
- `atualizar(id, mudanca)`: `PATCH /ride_offers?id=eq.<id>` com `Prefer: return=representation` e corpo `{ departure_time, total_seats, available_seats: total_seats, notes }`. Resposta `[linha]` → `RideOffer`; `[]` → erro `OfertaNaoAlteradaError` (recusada pelo banco: não é dono, já passou ou não existe).
- `apagar(id)`: `DELETE /ride_offers?id=eq.<id>` com `Prefer: return=representation`. `[]` → `OfertaNaoAlteradaError`.
- Tipo `MudancaDaOferta = Pick<RideOffer, 'departureTime' | 'totalSeats' | 'notes'>` em `core/models/ride-offer.ts`.
- Falha de rede continua virando `FalhaDeRedeError` no `authInterceptor` (ID23).

**Resolver (ID19) e página não encontrada**
- `core/resolvers/ride-offer.resolver.ts`: `rideOfferResolver: ResolveFn<RideOfferDetalhada>` chama `RideOfferService.buscarPorId(id)`; com `null`, devolve `new RedirectCommand(router.parseUrl('/pagina-nao-encontrada'))`. Usado em `ofertas/:id` e em `ofertas/:id/editar` (`resolve: { oferta: rideOfferResolver }`).
- Os componentes recebem a oferta como `oferta = input.required<RideOfferDetalhada>()`, pelo `withComponentInputBinding()` já ligado (a chave do resolve vira input). O `RideOfferDetail` deixa de buscar a oferta e perde o ramo "Oferta não encontrada." (CA8 substitui o CA14 da US01).
- `features/nao-encontrada/pagina-nao-encontrada.{ts,html,spec.ts}` (classe `PaginaNaoEncontrada`): título, frase e link para `/inicio` (CA9). Duas rotas para ela, dentro do Shell: `pagina-nao-encontrada` e, **por último na lista de filhos**, `{ path: '**' }` (a rota coringa, que engole tudo o que vier depois dela).

**Ações nos detalhes**
- `RideOfferDetail` calcula `podeAlterar = computed(() => sessao()?.email === oferta().driverId && Date.parse(oferta().departureTime) > Date.now())` (o `driverId` do modelo é o `driver_email`, Seção 6.1). "Editar" é um link para `/ofertas/<id>/editar`; "Excluir" é um botão.
- Avisos por query string, como o "Oferta publicada.": `?atualizada=1` nos detalhes e `?excluida=1` na Início (`excluida = input<string>()` no `Inicio`).

**Tela de edição (`features/driver/ride-offer-edit/`, classe `RideOfferEdit`)**
- Rota `ofertas/:id/editar` com `canActivate: [authGuard]`, `canDeactivate: [confirmarDescarteGuard]` e o resolver; fica **antes** de `ofertas/:id` na lista.
- Reactive Forms com `departureTime` (`datetime-local`, `[Validators.required, horarioFuturo]`), `seats` (`[required, min(1), max(4)]`) e `notes` (`maxLength(200)`), preenchidos com os valores atuais (o horário convertido de ISO para o texto local `AAAA-MM-DDTHH:mm`). O validador `horarioFuturo` é importado de `features/driver/ride-offer-form/` (mesma feature). As mensagens são as mesmas da US01, com `invalid && touched`.
- Sentido, bairro e ponto aparecem como texto (`<dl>`), sem campo.
- Estado do envio em signals (`enviando`, `falhaDeRede`), botão `[disabled]="form.invalid || enviando()"`, como na US01.
- Desistir: `PodeSair` ganha o opcional `mensagemDeDescarte?: string`, e o `confirmarDescarteGuard` usa `tela.mensagemDeDescarte ?? MENSAGEM_DE_DESCARTE`. A edição usa "Descartar as alterações? O que você mudou será perdido." e "Cancelar" volta aos detalhes.

**Excluir (nos detalhes)**
- `window.confirm('Excluir esta oferta? Ela some da busca.')`; confirmando, `apagar(id)`, e no sucesso `/inicio?excluida=1`. Signals `excluindo` e `falhaAoExcluir`.

**Documentação a atualizar no fechamento**
- `architecture.md`: Seção 4 (`core/resolvers/`, `features/nao-encontrada/`), Seção 6.1 (regra de oferta passada no banco), ID19 (o resolver deixa de ser só exemplo).

## Tarefas

- [x] **Tarefa 1 — mostrar a página não encontrada para endereço desconhecido**
  - Cobre: CA9
  - Teste primeiro: `pagina-nao-encontrada.spec.ts` prova, com as rotas reais, que `/qualquer-coisa` e `/pagina-nao-encontrada` mostram "Página não encontrada", a frase da spec e o link "Voltar para o Início" para `/inicio`, dentro da casca. Falha antes porque não há rota coringa nem a página.
  - Arquivos previstos: `features/nao-encontrada/pagina-nao-encontrada.{ts,html,spec.ts}`, `app.routes.ts`

- [x] **Tarefa 2 — buscar a oferta antes de abrir os detalhes, e levar a oferta inexistente para a página não encontrada**
  - Cobre: CA8
  - Teste primeiro: `ride-offer.resolver.spec.ts` prova que, com a oferta, o resolver a devolve e, com `null`, devolve um redirecionamento para `/pagina-nao-encontrada`; `ride-offer-detail.spec.ts` prova, com as rotas reais, que `/ofertas/<id inexistente>` termina em `/pagina-nao-encontrada` e que os detalhes continuam mostrando a oferta existente. Falha antes porque não há resolver e a tela mostra "Oferta não encontrada.".
  - Arquivos previstos: `core/resolvers/ride-offer.resolver.{ts,spec.ts}`, `features/driver/ride-offer-detail/ride-offer-detail.{ts,html,spec.ts}`, `app.routes.ts`, `features/driver/ride-offer-form/ride-offer-form.spec.ts` (o service falso passa a devolver uma oferta em `buscarPorId`, porque com o resolver o `null` leva à página não encontrada)

- [x] **Tarefa 3 — atualizar e apagar a oferta no Supabase, só o dono e só oferta futura**
  - Cobre: CA6, CA7 (no banco)
  - Teste primeiro: `ride-offer.service.spec.ts` prova que `atualizar` faz `PATCH /ride_offers?id=eq.<id>` com o corpo em snake_case (vagas disponíveis = total) e devolve a oferta, que `apagar` faz `DELETE ?id=eq.<id>`, e que `[]` (recusa do RLS) vira `OfertaNaoAlteradaError` nos dois. Falha antes porque os métodos não existem. O `schema.sql` ganha `departure_time > now()` nas políticas de UPDATE e DELETE (conferido à mão no SQL Editor e na prova com duas contas).
  - Arquivos previstos: `core/models/ride-offer.ts`, `core/services/ride-offer.service.{ts,spec.ts}`, `supabase/schema.sql`

- [x] **Tarefa 4 — mostrar "Editar" e "Excluir" só ao dono de oferta futura**
  - Cobre: CA1, CA7 (na tela)
  - Teste primeiro: `ride-offer-detail.spec.ts` (relógio simulado) prova que o dono de oferta futura vê "Editar" (link para `/ofertas/<id>/editar`) e "Excluir"; que outra pessoa não vê; e que o dono de oferta que já passou não vê. Falha antes porque não há ações.
  - Arquivos previstos: `features/driver/ride-offer-detail/ride-offer-detail.{ts,html,spec.ts}`

- [x] **Tarefa 5 — abrir a edição com o trajeto só para leitura e as mesmas regras da publicação**
  - Cobre: CA3, CA2 (bairro, ponto e sentido não trocam)
  - Teste primeiro: `ride-offer-edit.spec.ts` prova, com as rotas reais, que `/ofertas/<id>/editar` mostra sentido, bairro e ponto como texto (sem campo), os campos horário, vagas e observações preenchidos com a oferta, e, para cada regra, o par aceita/recusa com a mensagem da US01 e "Salvar" desligado. Falha antes porque a rota e a tela não existem.
  - Arquivos previstos: `features/driver/ride-offer-edit/ride-offer-edit.{ts,html,spec.ts}`, `app.routes.ts`, `features/driver/ride-offer-form/ride-offer-form.ts` e um arquivo comum em `features/driver/ride-offer-form/` com os validadores e as mensagens da oferta (apontamento 1 da revisão de código, aceito: publicar e editar usam as mesmas regras, sem cópia)

- [ ] **Tarefa 6 — salvar a edição e mostrar "Oferta atualizada." nos detalhes**
  - Cobre: CA2
  - Teste primeiro: `ride-offer-edit.spec.ts` prova que salvar chama `atualizar` com os valores digitados e navega para `/ofertas/<id>?atualizada=1`; `ride-offer-detail.spec.ts` prova que, com `atualizada`, aparece "Oferta atualizada.". Falha antes porque não há envio nem aviso.
  - Arquivos previstos: `features/driver/ride-offer-edit/ride-offer-edit.{ts,html,spec.ts}`, `features/driver/ride-offer-detail/ride-offer-detail.{ts,html,spec.ts}`

- [ ] **Tarefa 7 — avisar a falha ao salvar sem perder o que foi digitado, e impedir o envio duplo**
  - Cobre: CA10 (salvar), CA11
  - Teste primeiro: `ride-offer-edit.spec.ts` prova que, com `FalhaDeRedeError` ou `OfertaNaoAlteradaError`, aparece "Não foi possível salvar a oferta. Verifique sua conexão e tente novamente.", os campos mantêm os valores e o botão vira "Tentar novamente"; e que, com o envio pendente, o botão fica desligado com "Salvando…" e um segundo toque não chama o service. Falha antes porque a falha e o estado de envio não são tratados.
  - Arquivos previstos: `features/driver/ride-offer-edit/ride-offer-edit.{ts,html,spec.ts}`

- [ ] **Tarefa 8 — confirmar o descarte de uma edição alterada**
  - Cobre: CA4
  - Teste primeiro: `confirmar-descarte.guard.spec.ts` prova que o guard usa a mensagem da tela quando ela tem uma (e a padrão quando não tem); `ride-offer-edit.spec.ts` prova que "Cancelar" e a saída por link, com algo alterado, perguntam "Descartar as alterações? O que você mudou será perdido." — confirmando, vai para os detalhes sem chamar `atualizar`; recusando, os valores ficam — e que sem alteração, ou depois de salvar, não pergunta. Falha antes porque a edição não tem descarte e o guard tem mensagem fixa.
  - Arquivos previstos: `core/guards/confirmar-descarte.guard.{ts,spec.ts}`, `features/driver/ride-offer-edit/ride-offer-edit.{ts,html,spec.ts}`, `app.routes.ts`

- [ ] **Tarefa 9 — excluir a oferta com confirmação e avisar na tela Início**
  - Cobre: CA5
  - Teste primeiro: `ride-offer-detail.spec.ts` prova que "Excluir" pergunta "Excluir esta oferta? Ela some da busca."; confirmando, chama `apagar` e navega para `/inicio?excluida=1`; recusando, não chama; `inicio.spec.ts` prova que, com `excluida`, aparece "Oferta excluída.". Falha antes porque "Excluir" não faz nada e a Início não tem o aviso.
  - Arquivos previstos: `features/driver/ride-offer-detail/ride-offer-detail.{ts,html,spec.ts}`, `features/inicio/inicio.{ts,html,spec.ts}`

- [ ] **Tarefa 10 — avisar a falha ao excluir e impedir a exclusão duplicada**
  - Cobre: CA10 (excluir), CA12
  - Teste primeiro: `ride-offer-detail.spec.ts` prova que, com falha, aparece "Não foi possível excluir a oferta. Verifique sua conexão e tente novamente." e a oferta continua na tela com "Excluir" disponível; e que, com o pedido pendente, o botão fica desligado com "Excluindo…" e um segundo toque não chama `apagar`. Falha antes porque a falha e o estado de exclusão não são tratados.
  - Arquivos previstos: `features/driver/ride-offer-detail/ride-offer-detail.{ts,html,spec.ts}`

## Critérios sem tarefa

