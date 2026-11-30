# Parecer de Código — Tarefa 7 (rodada 2)

**Veredito:** APROVADO

Revisei o diff `git diff 81b457f6d3991d963ed9ce024c35ec5e409205df` contra `docs/architecture.md`. Pelo PowerShell com `C:` maiúsculo, `npm test` passou com 22 arquivos e 167 testes (eram 162 na r1) e `npm run lint` (`eslint .`) terminou sem erros. O aviso `ExperimentalWarning: localStorage is not available...` vem do Node e não derruba nenhum teste.

## Os itens aceitos na rodada 1 foram atendidos

**Item 1, atendido.** O filtro do carona não volta mais ao inicial quando a lista de bairros muda. Arquivo: `apps/web/src/app/features/passenger/ride-search/ride-search.ts:38-78`.
- `bairrosRecebidos` virou um `toSignal` sem `initialValue`, então `undefined` quer dizer "a lista ainda não chegou" (linha 38).
- `bairrosChegaram` é um `computed` booleano. Ele só muda uma vez, porque emissões seguintes não alteram o booleano (linha 45).
- `lembradoConferido` só rastreia `bairrosChegaram` e lê a lista com `untracked` (linhas 50-59). Por isso ele é recalculado uma única vez, e devolve sempre a mesma referência (`filtroLembrado` é constante) ou `null`.
- `direction` e `neighborhoodId` usam `linkedSignal({ source, computation })` e guardam `anterior.value` quando o campo já saiu do valor inicial (linhas 65-78). Uma nova emissão da lista não muda a fonte, então não apaga o que o carona escolheu.
- Testes novos com `Subject` provam isso (`ride-search.spec.ts`, describe "os bairros chegam depois de a busca abrir"):
  - o sentido marcado antes de a lista chegar continua marcado, inclusive numa segunda chegada;
  - uma nova chegada da lista não apaga o filtro escolhido;
  - uma lista nova sem o bairro lembrado não apaga a escolha nem a lembrança dela.
- Isso também deixa livre o "Tentar novamente" da Tarefa 8, como pedia o prejuízo citado na r1.

**Item a, atendido.** O segundo `effect` (`ride-search.ts:128-132`) chama `esquecer()` quando havia lembrança e a conferência dá `null`. Ele só roda depois de a lista chegar, porque antes disso o valor é `undefined`, não `null`. Dois testes provam o caso:
- o caminho síncrono: "um bairro lembrado que não existe mais abre como no CA4", que agora confere `filtroLembrado()` como `null`;
- o caminho assíncrono: a lembrança continua gravada antes de a lista chegar e é apagada quando ela chega.

Não há conflito entre os dois `effect`. O seletor de bairro só tem "Selecione" antes de a lista chegar, então o `lembrar` não roda no mesmo ciclo em que o `esquecer` dispara.

## O que confere com o architecture.md
- **Camada de dados:** o componente não toca no `localStorage`. Todo o acesso passa pelo `FiltroBuscaService` (`core/services/`, `providedIn: 'root'`), como pedem a Data Layer Rule e o ID15.
- **Injeção:** tudo vem por `inject()`. Não há injeção por construtor.
- **Estado:** fica em `signal`, `computed` e `linkedSignal`, e os `effect()` são efeitos colaterais, como pede o ID13. O `[(direction)]` e o `[(neighborhoodId)]` continuam ligados aos `model()` do `RideSearchFilter` (ID12).
- **Dependências:** `features/` importa só de `core/`.
- **Segredos:** não há segredo nem URL no código.
- **Erro:** o `try/catch` de `ler()` não esconde a falha. Está comentado, coberto pelo `it.each` de valores corrompidos, e o resultado é a tela do CA4.
- **Testes:** verificam comportamento (rádio marcado, valor do `select`, chamadas a `buscar`, o que está gravado via `ler()`). Não dependem de campos internos do componente.

## Apontamentos (bloqueiam)
Nenhum.

## Sugestões (não bloqueiam)
- **"Não mexeu" é tratado como "está no valor inicial"** (`ride-search.ts:65-71`). Exemplo: o filtro lembrado é "Volta" e, com a lista ainda carregando, o carona clica em "Volta" e depois em "Ida". Quando a lista chega, o sentido vira "Volta", por cima de uma escolha explícita. O caso é raro, só acontece na janela de carregamento e não perde dados. O comentário das linhas 61-64 já descreve essa regra. Se quiserem o "mexeu" de verdade, um signal booleano por campo resolveria. Hoje não justifica.
- **A `computation` dos dois `linkedSignal` é a mesma regra escrita duas vezes** (`ride-search.ts:67-70` e `74-77`), só com campo e tipo diferentes. Uma função `aplicarLembrado(campo)` deixaria a regra num lugar só, se ela mudar (por exemplo, pela sugestão acima).
- **Helpers repetidos no spec** (já citados na r1, agora em maior número). Em `ride-search.spec.ts`:
  - `marcados(raiz)` (linha 180) e dois `sentidoMarcado()` (linhas 249 e 406);
  - dois `atualizar()` (linhas 233 e 367);
  - dois `escolherSentido` (linhas 259 e 382);
  - dois `escolherBairro`, um que recebe o id (linha 267) e outro que recebe o nome (linha 373). Ter o mesmo nome com argumentos diferentes no mesmo arquivo confunde quem for manter.

  Levar esses helpers para o nível do arquivo, recebendo o `harness` ou a raiz, tiraria a duplicação.
- **Para a Tarefa 8** (`ride-search.ts:38-59`). Agora `direction()`, `neighborhoodId()`, `filtro()` e os dois `effect` dependem, pela cadeia `bairrosRecebidos → bairrosChegaram → lembradoConferido`, do `toSignal` de `listar()`. Se `listar()` der erro, o `toSignal` lança o erro na leitura, e agora o filtro também lança, não só a lista. Hoje a tela já quebra nesse caso, então não há regressão visível. Mas o CA8 vai precisar tratar o erro (por exemplo com `catchError`) sem confundir "falhou" com "ainda não chegou" (`undefined`). Se não fizer isso, a conferência do filtro lembrado pode nunca acontecer ou acontecer contra uma lista vazia, e o `esquecer()` do item a apagaria a lembrança por engano.
- **O `constructor` continua no meio dos campos** (`ride-search.ts:117-133`), entre `semResultado` e `rotuloDoSentidoOposto`. Foi sugestão na r1 e não foi promovida. Fica registrado só como questão de leitura.

## Observações fora do escopo deste diff
- `apps/web/src/app/core/services/auth.service.ts:102-105`: o `lerSessao()` faz `JSON.parse` sem `try` e sem validar o formato. É candidata a Issue de manutenção (repete a r1).
- `docs/architecture.md`, Seção 8: ainda não cita a chave `munte.filtroBusca`. O plano deixa isso para o fechamento.
- `localStorage` bloqueado pelo navegador (`SecurityError` em `getItem`, fora do `try` de `ler()`) é um risco da aplicação inteira, que o `AuthService` também tem. Não é desta tarefa.

Arquivos revisados:
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\filtro-busca.service.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\filtro-busca.service.spec.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts`
- Contexto (não alterados no diff): `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html`, `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search-filter\ride-search-filter.ts`, `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search-filter\ride-search-filter.html`

Não gravei nem alterei nenhum arquivo. O parecer precisa ser salvo pelo fluxo em `specs/4-us02-busca-e-filtros/reviews/tarefa-07-codigo-r2.md`.
