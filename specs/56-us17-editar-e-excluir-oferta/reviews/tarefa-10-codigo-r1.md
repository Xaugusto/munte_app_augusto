# Parecer de Código — Tarefa 10

**Veredito:** APROVADO

Revisei o diff contra `fda618f` (3 arquivos, todos staged). Os testes passam: 29 arquivos, 302 testes. `npm run lint` (eslint) termina sem nenhum erro.

## Apontamentos (bloqueiam)
Nenhum.

Itens que conferi contra o `docs/architecture.md`:
- **Estado:** `excluindo` e `falhaAoExcluir` são `signal()` e usam `inject()` já existente. Isso atende as linhas 14 e 17 e o ID10.
- **Template:** a exibição condicional usa `@if` (ID6). O `[disabled]="excluindo()"` segue o mesmo padrão de `enviando()` do ID24.
- **Camadas:** o componente fala só com `RideOfferService.apagar()` e não chama o `HttpClient` direto. O `OfertaNaoAlteradaError` nasce no service (`unicaAlterada` em `C:/Users/Gabriel/Desktop/munte_app/apps/web/src/app/core/services/ride-offer.service.ts:105`). O `FalhaDeRedeError` nasce no interceptor, como manda a seção 8 / ID22.
- **Tratamento de erro:** não engole nenhuma falha. Os dois erros previstos viram aviso visível (`role="alert"`) e o resto vai ao `ErrorHandler`. É o mesmo desenho de `salvar()` em `C:/Users/Gabriel/Desktop/munte_app/apps/web/src/app/features/driver/ride-offer-edit/ride-offer-edit.ts:118`, como você decidiu. `excluindo` é desligado antes do desvio, então o botão volta a ficar disponível nos dois caminhos de erro.
- **Duplicação:** o `instanceof FalhaDeRedeError || instanceof OfertaNaoAlteradaError` se repete em ride-offer-edit.ts. São duas ocorrências de uma linha cada, com reação diferente em cada tela. Uma abstração aqui seria indireção sem ganho, então não aponto.
- **Testes:** são escritos pelo que o usuário vê (texto do botão, `disabled`, `role="alert"`, URL, valores na tela) e pelos colaboradores (`apagar`, `confirm`, `handleError`). Não tocam nos signals internos, então sobrevivem a uma refatoração.
- Não há segredo nem URL de ambiente no código.

## Sugestões (não bloqueiam)
- O teste de CA12 em `C:/Users/Gabriel/Desktop/munte_app/apps/web/src/app/features/driver/ride-offer-detail/ride-offer-detail.spec.ts` usa `botao!.click()` com o botão já desligado. No DOM, um botão desligado não dispara `(click)`, então esse teste prova o atributo `disabled` e não exercita a guarda `if (this.excluindo()) return;` (ride-offer-detail.ts:67). A guarda é defensiva e você pediu por ela. Se quiser cobri-la, dá para chamar o handler por um caminho que ignore o `disabled`, como `triggerEventHandler('click')` no `DebugElement`. Hoje, se alguém apagar a guarda, nenhum teste quebra.
- No `it.each`, `throwError(criarErro)` recebe a fábrica direto. Está correto, mas os outros testes usam `throwError(() => new ...)`. Uniformizar ajuda a leitura.

## Observações fora do escopo deste diff
- Nenhuma.
