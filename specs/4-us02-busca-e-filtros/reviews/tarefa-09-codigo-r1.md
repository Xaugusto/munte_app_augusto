# Parecer de Código: Tarefa 9 (rodada 1)

**Veredito:** APROVADO

Revisei o diff `git diff a52fd99 -- apps/web` contra `C:\Users\Gabriel\Desktop\munte_app\docs\architecture.md`. São três arquivos:
- `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts`
- `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html`
- `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts`

Ignorei o `apps/api/db.json`, como pedido.

Rodei os testes e o lint pelo PowerShell com `C:` maiúsculo:
- `npm test`: 23 arquivos e 183 testes, todos passando.
- `npm run lint`: terminou sem nenhum erro ou aviso.

## Apontamentos (bloqueiam)
Nenhum.

Itens que verifiquei e que estão de acordo:
- **Camada de dados (Seção 1).** O componente não fala com o servidor. A espera é só um estado novo da união `ResultadoBusca` (`ride-search.ts:34-38`), emitido por `startWith` dentro do `buscar()` privado (`ride-search.ts:233`), por cima de `rideOfferService.buscar`. O `RideOfferService` não foi alterado e nenhum `HttpClient` entrou no componente.
- **Signals e ponte RxJS (ID10/ID25).** `carregando` é um `computed` derivado de `resultado` (`ride-search.ts:167`). Não há estado em propriedade de classe nem `effect` novo.
- **Ordem dos operadores.** O `startWith` vem depois de `map` e `avisarFalhaDeRede` (`ride-search.ts:231-233`). Assim o "carregando" é emitido antes de cada busca e não é afetado pelo `catchError`. Com o `switchMap` (`ride-search.ts:139`), uma troca de filtro com a busca pendente cancela a anterior e volta ao "carregando". O "Tentar novamente" passa pelo mesmo caminho, porque o `pedido` muda.
- **Control flow (ID6).** O template usa `@if`/`@else if` (`ride-search.html:29,33`) e não há `*ngIf`. O aviso ficou fora do `@defer`, então o `@defer`/`@loading` do ID9 (`ride-search.html:57-72`) continua só esperando o código do cartão. O comentário em `ride-search.html:30-31` explica essa separação.
- **Nada escrito à mão no código.** Não há segredo, URL de ambiente nem token. O texto "Carregando caronas…" só existe no template e no teste. Procurei por `Carregando`, `spinner` e `startWith` em `apps/web/src`, e o diff não repete nenhuma regra que já exista no repo.
- **Erro.** A tarefa não mexe no tratamento de falha. A falha de rede continua indo para `{ estado: 'erro' }` e o aviso do CA8 sai como antes.
- **Abstração.** Não foi criada nenhuma indireção nova: é um estado a mais numa união que já existia.
- **Testes (`ride-search.spec.ts:784-859`).** Eles observam o comportamento (texto na tela, botões, número de `app-ride-offer-card`) com um `Subject` pendente, como o plano pede. Cobrem três casos: a primeira busca, a troca de filtro saindo de "Nenhuma carona encontrada" e o "Tentar novamente". Os helpers `buscaPendente` e `responder` são locais ao `describe` e não vazam para o resto da suíte.

## Sugestões (não bloqueiam)
- **Teste preso à estrutura.** `ride-search.spec.ts:811`, `expect(await harness.fixture.getDeferBlocks(), 'blocos @defer').toHaveLength(0)`, confere a estrutura do template, não o que o carona vê. Se um dia o aviso for para um `@placeholder` de `@defer`, esse teste quebra sem que nada mude para o usuário. Não bloqueia porque o mesmo padrão já existe em `ride-search.spec.ts:575` e protege uma exigência do ID9. Fica a critério da equipe manter.
- **Tipo genérico redundante.** O parâmetro de tipo em `startWith<ResultadoBusca>` (`ride-search.ts:233`) não é necessário, porque o retorno de `buscar()` já é `Observable<ResultadoBusca>`. É só estilo e não afeta nada.

## Observações fora do escopo deste diff
- **Espera dos bairros, para o revisor de conformidade e não para mim.** Enquanto a lista de bairros não chega (`bairrosRecebidos` é `undefined`, em `ride-search.ts:76-82`), a tela mostra "Escolha um bairro para ver as caronas." (`ride-search.html:75`) em vez de um aviso de carregamento, inclusive quando há um filtro lembrado esperando a conferência (CA7). Esse trecho não foi tocado pelo diff. Se o CA9 incluir a espera pelos bairros, isso precisa ser triado. Se não incluir, pode virar Issue de manutenção.
- **Erro que derruba a busca (anterior a esta tarefa).** `avisarFalhaDeRede` (`ride-search.ts:45-49`) devolve com `throwError` todo erro que não seja `FalhaDeRedeError`. Isso encerra o fluxo do `resultado`, e a busca para de reagir a novas trocas de filtro (por exemplo, depois de um HTTP 500). Candidato a Issue de manutenção.
