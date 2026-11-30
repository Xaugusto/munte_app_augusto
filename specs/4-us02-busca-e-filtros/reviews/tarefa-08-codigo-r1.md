# Parecer de Código — Tarefa 8 (rodada 1)

**Veredito:** APROVADO

Revisei o diff completo (`git diff 79afa1c -- apps/web`, ignorando `apps/api/db.json`) contra `C:\Users\Gabriel\Desktop\munte_app\docs\architecture.md`.

Testes, rodados pelo PowerShell: 23 arquivos, **180 testes passando**. Lint (`npm run lint`): **sem erros**.

## Apontamentos (bloqueiam)

Nenhum.

O que conferi:
- **Camadas (Data Layer Rule, Seção 8):** o componente não toca no `HttpClient` nem no `HttpErrorResponse`. A troca de `status 0` por `FalhaDeRedeError` fica em `core/services` (`falha-de-rede.ts:8-14`, `neighborhood.service.ts:15-17`, `ride-offer.service.ts:68-71`). A tela só conhece o erro de domínio (`ride-search.ts:41-45`).
- **Dependências (Seção 4):** a feature importa só de `core/`. `core/` não importa nada de `features/` nem de `shared/`.
- **Sintaxe (Seção 1 e ID6/10/11/15/25):** `@if`/`@else if` no template, `inject()` nos services e no componente, estado em `signal()`/`computed()`, handler que só atualiza signal (`tentarDeNovo`, `ride-search.ts:207-209`), ponte com `toSignal`/`toObservable` e `switchMap`.
- **Tratamento de erro:** nada é engolido em silêncio. Só a `FalhaDeRedeError` vira estado de tela. Qualquer outro erro volta a ser lançado (`ride-search.ts:43`, `falha-de-rede.ts:11`), o que segue o "Fora de escopo" da spec (só a falha que o navegador reporta).
- **Duplicação:** a regra `status === 0` ainda existe em `auth.service.ts:108-110` e `ride-offer.service.ts:30-34` (`criar`). O plan.md (linha 29) já decidiu isso: o operador novo vale só para o código novo e a migração das cópias antigas fica com a #36. O comentário em `falha-de-rede.ts:7` registra essa decisão. Por isso não conto como apontamento.
- **Abstrações:** `converterFalhaDeRede` é usado em 2 services e `avisarFalhaDeRede` em 2 fluxos (bairros e ofertas). Nenhuma das duas serve a um caso só.
- **Testes:** testam o contrato (o service devolve `FalhaDeRedeError`, a tela mostra o aviso, o filtro continua marcado, "Tentar novamente" busca de novo) e não a estrutura interna. As contagens de chamadas (`listar` 1x/2x) provam um comportamento da spec ("sem recarregar os bairros").

## Sugestões (não bloqueiam)

- **Signal usado antes de ser declarado e dependência circular**, em `ride-search.ts:72-77` e `:85`. O `filter` da carga dos bairros lê `this.bairrosChegaram`, que só é declarado na linha 85 e é derivado do próprio `bairrosRecebidos` que esse `filter` alimenta. Hoje funciona porque o `toObservable` só emite dentro de um effect, quando a classe já terminou de montar. Se alguém reordenar os campos ou trocar a fonte por uma síncrona, aparece um `TypeError` em tempo de execução. Vale um comentário explicando essa dependência de ordem, ou montar o fluxo sem ler o signal derivado.
- **Três jeitos de representar a falha**, em `ride-search.ts:33-34` e `:69-72`. Os bairros usam valores especiais (`undefined` = ainda não chegou, `null` = falhou, `[]` = chegou vazio). O resultado da busca usa uma união com rótulo (`estado: 'erro'`). A Tarefa 9 (CA9, "Carregando…") vai mexer exatamente nesses estados. Usar uma união com rótulo também para os bairros deixaria o `falhou` (`:140-142`) e o `bairrosChegaram` mais fáceis de ler e menos sujeitos a confundir `null` com `undefined`.
- **`FalhaDeRedeError` mora em `auth.service.ts:31`**, mas agora é usado por `falha-de-rede.ts`, `neighborhood.service.ts` (via operador), `ride-offer.service.ts` e `ride-search.ts`. Com isso, um service de bairros depende do módulo de autenticação só por causa da classe. O lugar natural é `falha-de-rede.ts`. Cabe na #36.
- **Funções auxiliares de teste copiadas uma terceira vez** em `ride-search.spec.ts:379-410` (`atualizar`, `raiz`, `texto`, `sentidoMarcado`, `botao`, `tocar`). Elas repetem as de `:242-281` e `:461-518`. Se a forma de achar botões ou o rótulo do rádio mudar, são três lugares para corrigir. Dá para subir essas funções para o topo do arquivo, recebendo o `harness`.
- **Classes do botão secundário repetidas:** a mesma lista de classes Tailwind aparece agora 3 vezes em `ride-search.html` (`:22`, `:37`, `:44`) e 1 em `ride-offer-form.html`. O ID5 aceita utility-first, mas, se o padrão continuar crescendo, ele é candidato a componente em `shared/components/`.
- **Parâmetros de tipo redundantes:** `avisarFalhaDeRede<ResultadoBusca, ResultadoBusca>` (`ride-search.ts:223`) declara os dois tipos à mão, enquanto a outra chamada (`:75`) deixa o TypeScript deduzir. Bastaria tipar o valor de aviso.

## Observações fora do escopo deste diff

- **Não existe `errorInterceptor` em `core/interceptors/`** (a pasta nem existe), embora o ID23 diga que ele "centraliza toast + log + retry policy". A conversão de erro está espalhada pelos services (AuthService, `criar` e agora o operador). Candidata a Issue de manutenção, junto com a #36.
- **Um erro HTTP que não seja de rede (ex.: 500) quebra a tela de vez.** O erro chega ao `toSignal` (`ride-search.ts:72` e `:134`), a leitura do signal passa a lançar a cada ciclo de detecção de mudanças, e o `switchMap` da busca morre: trocar o filtro ou tocar em "Tentar novamente" não recupera mais nada. Isso já acontecia antes da tarefa e a spec exclui esse caso do CA8, mas vale uma Issue para definir o comportamento do erro do servidor.
