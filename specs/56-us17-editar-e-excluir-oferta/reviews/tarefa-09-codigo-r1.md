# Parecer de Código — Tarefa 9

**Veredito:** APROVADO

Verifiquei pelo PowerShell com `C:` maiúsculo: `npm test` passou 29 arquivos e 297 testes, e `npm run lint` (eslint) terminou sem nenhum erro.

## Apontamentos (bloqueiam)
Nenhum.

Itens que conferi contra `C:/Users/Gabriel/Desktop/munte_app/docs/architecture.md`:
- **Camada de dados (Seção 1, Data Layer Rule; ID22):** `RideOfferDetail.excluir()` não usa o `HttpClient`. Ele chama `RideOfferService.apagar(id)`, que já existe em `core/services/ride-offer.service.ts:97` e tem testes próprios em `ride-offer.service.spec.ts:341`. Não criei regra nova nem dupliquei nada.
- **DI e sintaxe (Seção 1; ID6, ID11, ID15):** `RideOfferService`, `Router` e `ErrorHandler` entram por `inject()`. O template usa `@if` e `(click)="excluir()"`.
- **Parâmetro da URL (ID16/ID17):** `Inicio.excluida = input<string>()` é preenchido pelo `withComponentInputBinding()`, que está ligado em `app.config.ts:12`. É o mesmo padrão de `publicada` e `atualizada` em `ride-offer-detail.ts:34-35`. O `inicio.spec.ts` passou a usar `provideRouter(routes, withComponentInputBinding())`, igual à produção.
- **Regra de dependência (Seção 4):** de `features/` para `core/` apenas. O `PONTO_NA_FACULDADE`, que já existia, continua vindo de `core/config`. Não há URL nem chave escrita no código.
- **Tratamento de erro:** o `error` do subscribe repassa a falha ao `ErrorHandler`, como você decidiu, então ela não some em silêncio. O teste `ride-offer-detail.spec.ts:360` cobre esse caminho e confere que a tela fica nos detalhes. O aviso visível e o "Excluindo…" ficam para a Tarefa 10.
- **`window.confirm` direto no componente:** segue o padrão que o repositório já usa (`ride-offer-edit.ts:88`, `ride-offer-form.ts:86`, `confirmar-descarte.guard.ts:14`). Não é abstração nova nem indireção.
- **Testes:** verificam comportamento, não detalhes internos: o clique no botão pelo texto, a pergunta exata passada ao `confirm`, `apagar('7')`, a URL final do `Router` e o texto do aviso. Nenhum depende de membro privado do componente.

## Sugestões (não bloqueiam)
- A frase `'Excluir esta oferta? Ela some da busca.'` está escrita direto em `ride-offer-detail.ts:56`. As outras mensagens de confirmação usam constante (`MENSAGEM_DE_DESCARTE`, `mensagemDeDescarte`). Uma constante local deixaria igual, mas não há ganho concreto enquanto a frase aparece num lugar só.
- No `inicio.spec.ts:152`, o teste busca o aviso pelo seletor `[role="status"]`. Se outro elemento `role="status"` aparecer antes na Início (por exemplo, a falha ao sair, se ganhar esse papel), o teste pega o elemento errado. Buscar pelo texto, como faz o teste negativo da linha 159, deixa os dois iguais e menos frágeis.
- Em `ride-offer-detail.spec.ts`, o `afterEach` do bloco CA5 chama `vi.restoreAllMocks()`, mas os `vi.fn` globais já são recriados a cada `beforeEach`. Hoje isso não quebra nada. Basta saber que ele também desfaz o spy de `window.confirm`, que é o efeito que se quer.

## Observações fora do escopo deste diff
- Nenhuma.
