# Parecer de Código: Tarefa 1, rodada 1

**Veredito:** APROVADO

Revisei o diff inteiro (`git diff 6abbb35`) contra o `docs/architecture.md`. Rodei os testes e o lint no PowerShell com `C:` maiúsculo: `npm test` deu 18 arquivos e 126 testes passando, e `npm run lint` (eslint) terminou sem nenhum erro ou aviso.

## Apontamentos (bloqueiam)

Nenhum. Conferi cada regra da régua:
- **Data Layer Rule (Seção 1 e Seções 2/8):** o componente não toca no `HttpClient`. A URL e o formato do ViaCEP ficam só em `core/services/endereco.service.ts`.
- **`inject()` e `providedIn: 'root'` (ID15):** respeitados, em `endereco.service.ts:7-9` e `ride-offer-detail.ts:21`.
- **Estado em signals e a ponte `toSignal`/`toObservable` (ID10 e ID25):** respeitados em `ride-offer-detail.ts:34-39`.
- **Control flow `@if`/`@switch` (ID6):** respeitado em `ride-offer-detail.html:21-33`. Não aparece `*ngIf`.
- **Regra de dependência (Seção 4):** `core/services` importa só `core/config` e `core/models`, e `features` importa só `core`.
- **`VIACEP_URL`:** está centralizada em `core/config/api.config.ts:5`, ao lado de `API_URL`. É uma URL pública e fixa, não de ambiente, e segue o padrão que já existe.
- **Testes:**
  - O do service verifica o contrato HTTP real (URL, método e o corte da resposta) com `HttpTestingController`.
  - O do componente substitui o service na fronteira da camada.

  Nenhum dos dois depende de detalhe interno.
- **Duplicação:** procurei por `viacep`, `VIACEP` e `API_URL` no repo. Não existe outra consulta de CEP nem outra regra equivalente.

## Sugestões (não bloqueiam)

- **Nome repetido no template** (`ride-offer-detail.html:21`). `@if (endereco(); as endereco)` reaproveita o nome do signal, e daí sai `endereco.endereco.logradouro` (linhas 27-28), que é confuso de ler. Um alias como `as e` ou `as estadoDoEndereco` deixa claro o que é estado e o que é endereço, principalmente quando as Tarefas 2 a 4 trouxerem mais `@case`.
- **Tipo da resposta do ViaCEP** (`endereco.service.ts:14`). `.get<Endereco>` declara a resposta bruta como `Endereco`, mas ela traz mais campos e, na Tarefa 2, pode ser `{ erro: "true" }`. Um tipo interno para a resposta, mapeado para `Endereco` no `map`, evita que o compilador garanta algo falso quando o caso `erro` entrar.
- **CEP sem `encodeURIComponent`** (`endereco.service.ts:14`). O `buscarPorId` do `ride-offer.service.ts` codifica o parâmetro que vai na URL. Aqui o CEP vem do banco e o contrato diz "8 dígitos", então o risco é baixo, mas fica inconsistente com o padrão do repo.
- **União e `@switch` com um caso só** (`ride-offer-detail.ts:12`, `ride-offer-detail.html:25-30`). Por enquanto são uma indireção sem ganho. Não aponto como bloqueio porque o plan.md já prevê os 4 estados e as Tarefas 2 a 4 completam a estrutura. Se o plano mudar, vale simplificar.
- **Dado de teste inconsistente** (`ride-offer-detail.spec.ts`, teste US15 CA1). O ponto `id: '2'`, `Igreja matriz` usa o CEP `80010010`, que no `db.json` é do ponto 1. Não quebra nada, mas confunde quem comparar o teste com o banco.
- **Checagem de "logo abaixo de Ponto"** (no mesmo teste). A navegação por `parentElement.nextElementSibling` está escrita direto no corpo do teste. Um helper ao lado de `valorDe` (por exemplo, `rotuloSeguinte(raiz, 'Ponto')`) deixaria o teste mais legível e concentraria em um lugar só a dependência da estrutura `div > dt + dd`.

## Observações (fora do escopo desta tarefa e fora deste diff)

- **Falha do ViaCEP derruba a tela inteira (Tarefa 2).** Hoje um erro em `buscarPorCep` chega ao `toSignal` sem `catchError` (`ride-offer-detail.ts:34-39`). O `toSignal` relança o erro quando `endereco()` é lido no template (`html:21`), e com isso falha a renderização de todos os detalhes, não só da linha de endereço. É exatamente o que a Tarefa 2 resolve com o `catchError` dentro do `switchMap`. Só registro que esta branch não deve ir para a `develop` antes da Tarefa 2.
- **Ponto sem CEP (Tarefa 4).** `oferta.pickupPoint.cep ?? ''` (`ride-offer-detail.ts:45`) consulta `.../ws//json/` de propósito, como combinado, para a Tarefa 4 ter RED.
- **`converterFalhaDeRede()`.** O plan.md diz que esse operador "da US02" vai ser usado na Tarefa 2, mas ele ainda não existe no repo: a busca não encontrou nada. Hoje a conversão de status 0 em `FalhaDeRedeError` está escrita direto dentro de `ride-offer.service.ts`. Na Tarefa 2 vale extrair o operador em vez de copiar o bloco, para não duplicar a regra.
- **CEPs de exemplo do `db.json`.** Não conferi se os 9 CEPs existem de fato no ViaCEP, porque meu Bash é restrito a diff e testes. Isso fica para o revisor de conformidade ou para o usuário.
- **`docs/architecture.md`.** Ainda não registra `PickupPoint.cep?`, o `EnderecoService` nem o `VIACEP_URL`. O plano já deixa essa atualização para o fechamento da Issue.

Arquivos revisados:
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\endereco.service.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\endereco.service.spec.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\models\endereco.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\models\neighborhood.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\config\api.config.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.html
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.spec.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\api\db.json

Não gravei nenhum arquivo. A gravação do parecer em `specs/39-us15-endereco-do-ponto/reviews/tarefa-01-codigo-r1.md` fica com o fluxo.
