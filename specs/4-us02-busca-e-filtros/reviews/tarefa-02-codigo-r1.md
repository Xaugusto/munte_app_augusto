# Parecer de Código — Tarefa 2

**Veredito:** APROVADO

Diff revisado: `git diff f3bb117445c0b6e267de3a61bb6d9ac3c63914ec`, lido inteiro. Não alterei nenhum arquivo.

Testes e lint rodados pelo PowerShell com `C:` maiúsculo, em `C:\Users\Gabriel\Desktop\munte_app\apps\web`:
- `npm test`: 20 arquivos e 133 testes passando.
- `npm run lint`: sem nenhum erro nem aviso.

## Apontamentos (bloqueiam)

Nenhum.

Itens que conferi contra o `docs/architecture.md`, todos dentro da regra:
- **Camadas e dependências:** `RideSearch` só pega os bairros pelo `NeighborhoodService` (Data Layer Rule). Nenhum componente usa o `HttpClient`. `features/passenger` importa só `core/` e o próprio `passenger`. O `Header` (em `shared/`) continua sem importar `core/` (Seção 4). O comentário em `header.ts:15-16` explica isso.
- **Padrões da Seção 1:**
  - nenhum componente escreve `standalone: true`;
  - injeção por `inject()`;
  - estado em `signal()`;
  - `input.required()` e `model()` no filtro (ID12 e ID14);
  - `[(direction)]` e `[(neighborhoodId)]` ligados a `WritableSignal` no pai;
  - `@for` com `track neighborhood.id` (ID7);
  - os handlers `(change)` atualizam signals (ID11);
  - os bairros vêm por `toSignal(..., { initialValue: [] })` (ID25).
- **Rotas:** `caronas` é rota filha do `Shell`, com `loadComponent` (lazy) e `canActivate: [authGuard]` (ID18 e ID19). Ela não conflita com `ofertas/:id`.
- **Configuração:** nenhuma URL, chave ou segredo no código.
- **Erros:** nenhum é engolido. Se `listar()` falhar, o `toSignal` propaga o erro, e o tratamento do CA8 é da Tarefa 8.
- **Abstração:** só o `RideSearchFilter`, que o plano aprovado já previa e que existe para mostrar o `model()` (ID12).
- **Testes:** buscam os elementos pelo que o usuário vê (texto do rótulo, `label[for]`, `closest('label')`). Usam as rotas reais com `RouterTestingHarness`, e o stub do `AuthService` segue o padrão que já existe no repositório.

## Sugestões (não bloqueiam)

- **Afirmação que hoje nunca falha:** `apps/web/src/app/features/passenger/ride-search/ride-search.spec.ts:91`
  `expect(raiz.querySelectorAll('app-ride-offer-card')).toHaveLength(0);`
  - O seletor `app-ride-offer-card` ainda não existe, só nasce na Tarefa 4. Por isso essa linha passa qualquer que seja o conteúdo da tela, e a parte "sem nenhuma oferta" do CA4 não tem prova real nesta tarefa.
  - Ela também depende do nome do seletor. Se a Tarefa 4 der outro nome ao cartão, o teste continua verde sem testar nada, e ninguém percebe.
  - Sugestão: na Tarefa 4, confirmar que o seletor é esse. Ou trocar por algo que o usuário vê, como a ausência dos rótulos dos pontos ou de um `role`/`aria-label` da lista de resultados.
- **Texto do CA4 sempre visível:** `apps/web/src/app/features/passenger/ride-search/ride-search.html:12`
  - Hoje "Escolha um bairro para ver as caronas." aparece mesmo com um bairro escolhido. Nesta tarefa não importa, porque ainda não há resultado.
  - O plano já leva esse texto para o `@else` do `@if (neighborhoodId())`. Vale fazer isso logo na Tarefa 3, para nenhum teste novo passar com o aviso e um resultado aparecendo juntos.
- **`id` e `name` fixos no filtro:** `apps/web/src/app/features/passenger/ride-search-filter/ride-search-filter.html:9, 19, 30-32`
  - `name="filtro-direction"` e `id="filtro-neighborhoodId"` são fixos. Duas instâncias do filtro na mesma página juntariam os rádios num grupo só e repetiriam o `id`, o que quebra o `label[for]`.
  - Hoje há uma instância só, então não há prejuízo. Fica o registro para o caso de o filtro ser reaproveitado.
- **Atributo `value` dos rádios sem uso:** `ride-search-filter.html:8, 18`
  - `value="outbound"` e `value="return"` não são lidos, porque o `(change)` grava o literal direto. Não causa problema, mas quem ler pode achar que o valor vem do DOM.
- **Marcação repetida:** o bloco "Sentido" (rádios) e o bloco "Bairro" (`<select>` com "Selecione") repetem a estrutura e as classes de `features/driver/ride-offer-form/ride-offer-form.html:12-52`.
  - Não é a mesma regra: um usa Reactive Forms com validação e o outro usa `model()`. Por isso não reprova.
  - Se aparecer um terceiro uso, vale pensar num campo visual em `shared/components/` (ID5).

## Observações fora do escopo deste diff

- **Stub do `AuthService` repetido nos specs:** o stub `{ sessao: signal(...), autenticado: signal(...) }` está montado à mão em 8 specs: `app.spec.ts`, `auth.guard.spec.ts`, `ride-offer.service.spec.ts`, `auth-callback.spec.ts`, `login.spec.ts`, `ride-offer-form.spec.ts`, `inicio.spec.ts` e agora `ride-search.spec.ts`.
  - Se o `AuthService` público mudar (por exemplo, na troca para o Supabase na #25), os 8 quebram juntos.
  - Pode virar uma Issue de manutenção para criar um helper de teste compartilhado. Este diff só seguiu o padrão que já existia.
- **`BAIRROS` de teste repetido:** a lista de bairros e pontos de exemplo (`Centro` e `Vila Nova` com 3 pontos cada) se repete entre os specs. Pode entrar na mesma Issue, para centralizar os dados de teste.
