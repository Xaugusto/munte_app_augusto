# Parecer de Código: Tarefa 2 (rodada 1)

**Veredito:** APROVADO

Revisei o diff `git diff 4ce7667b76134fc623efef3849c6903c7d8d2d72` (5 arquivos, no índice) contra `C:\Users\Gabriel\Desktop\munte_app\docs\architecture.md`, a spec e as Decisões técnicas do plano. Rodei os dois comandos pelo PowerShell com `C:` maiúsculo: `npm test` teve 18 arquivos e 130 testes passando, e `npm run lint` (eslint) terminou sem erros. Não alterei nenhum arquivo.

## Apontamentos (bloqueiam)

Nenhum.

O que conferi e não reprova:
- **Data Layer Rule (Seção 1) e Seção 8:** a tela não conhece a URL nem o formato do ViaCEP. A resposta `{ "erro": "true" }` vira `null` dentro do `EnderecoService` (`apps/web/src/app/core/services/endereco.service.ts:17-29`). A URL vem de `VIACEP_URL`, em `core/config`, e não está escrita no código.
- **Erro engolido em silêncio:** não é o caso. O `catchError` em `apps/web/src/app/features/driver/ride-offer-detail/ride-offer-detail.ts:50` transforma a falha num estado que aparece na tela ("Endereço indisponível."). É o que o CA2 pede ("qualquer falha dá o mesmo aviso") e o que o plano decide (o service deixa o erro seguir, a tela o trata, o `catchError` fica dentro do `switchMap`). Como fica no fluxo interno, o signal `endereco` não termina com erro e a oferta não cai junto.
- **Duplicação:** o "não encontrado vira `null`" segue a mesma convenção do `RideOfferService.buscarPorId`, em que o 404 vira `null` (`ride-offer.service.ts:39-50`). Não há regra repetida nem um utilitário que já existisse para reaproveitar. O `converterFalhaDeRede` da US02 não está no repositório, como o plano registra.
- **Abstração sem ganho:** `RespostaDoViaCep` (`endereco.service.ts:9`) é um tipo local que permite o `'erro' in resposta`. `EstadoDoEndereco` (`ride-offer-detail.ts:12`) é a união prevista no plano. Nenhum dos dois é indireção desnecessária.
- **Sintaxe e padrões:** `@if ... as` e `@switch/@case` (ID6), `inject()`, estado em signal via `toSignal`/`toObservable` (ID25). Trocar o alias do template de `endereco` para `consulta` (`ride-offer-detail.html:21`) também acaba com a sombra do nome do signal.
- **Testes:** os testes da tela simulam o service e conferem o texto renderizado pelo par `dt`/`dd`. O CA2 usa um `Error` genérico, sem `HttpErrorResponse`, então não ficam presos a detalhe de implementação. O teste do service confere o contrato "a falha segue como erro" com `rejects.toMatchObject({ status: 503 })` e mantém o `http.verify()`.

## Sugestões (não bloqueiam)

- `apps/web/src/app/core/services/endereco.service.spec.ts:53-59`: o `'erro' in resposta` também cobre a forma antiga do ViaCEP, `{ "erro": true }` com booleano. Um teste com essa variante deixaria essa robustez registrada, porque hoje ela é só acidental. O tipo `{ erro: 'true' }` em `endereco.service.ts:9` descreve apenas a forma atual. Para o compilador não faz diferença, mas um comentário evitaria que alguém troque o `in` por `resposta.erro === 'true'` sem perceber.
- `apps/web/src/app/features/driver/ride-offer-detail/ride-offer-detail.ts:50`: o `catchError(() => ...)` sem parâmetro também converte em "indisponivel" qualquer exceção de programação que aconteça no `map` logo acima. Pelo CA2 o comportamento está correto. Quando existir o `errorInterceptor` (ID23), vale garantir que a falha fique registrada em algum lugar e não termine só no aviso da tela.

## Observações fora do escopo deste diff

- Entre esta tarefa e a Tarefa 4, um ponto sem CEP consulta `/ws//json/` por causa do `cep ?? ''` deixado de propósito. O ViaCEP responde 400 e a tela passa a mostrar "Endereço indisponível." para esses pontos. Isso já está previsto na Tarefa 4 e não aponto.
- A Seção 4 e o ID23 do `architecture.md` declaram `core/interceptors/` com `authInterceptor` e `errorInterceptor`, que não existem no repositório (a busca não achou nenhum interceptor). Isso vem de antes deste diff e pode virar Issue de manutenção.
- As atualizações do `architecture.md` listadas no plano (`PickupPoint.cep?`, `EnderecoService`/`VIACEP_URL` na Seção 4, ID20, Seção 8) continuam pendentes para o fechamento da Issue, como o plano prevê.
