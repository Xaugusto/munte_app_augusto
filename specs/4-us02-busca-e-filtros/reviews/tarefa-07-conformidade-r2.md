# Parecer de Conformidade — Tarefa 7 (rodada 2)

**Veredito:** APROVADO

Revisei o diff `git diff 81b457f6d3991d963ed9ce024c35ec5e409205df` contra o CA7 da spec, o texto da Tarefa 7 no plano e as decisões da rodada 1. Rodei `npm test` pelo PowerShell em `C:\Users\Gabriel\Desktop\munte_app\apps\web`: os 22 arquivos e os 167 testes passaram. Na rodada 1 eram 162, então há 5 testes novos. Nenhum falhou.

## Itens aceitos na rodada 1 (tarefa-07-decisoes-r1.md)
| # | Item aceito | Situação | Onde |
| --- | --- | --- | --- |
| 1 | Uma nova emissão da lista de bairros não pode mais apagar o filtro que o carona escolheu | atendido | `ride-search.ts:38-78`. A lista virou `toSignal` sem `initialValue`, e `bairrosChegaram` muda uma única vez. `lembradoConferido` lê a lista com `untracked`. Os `linkedSignal` com `source`/`computation` guardam o valor anterior. Testes novos em `ride-search.spec.ts`, no bloco "CA7: os bairros chegam depois de a busca abrir", com um `Subject`: o sentido marcado antes de a lista chegar se mantém quando ela chega e quando chega de novo; uma nova chegada não apaga o filtro escolhido nem repete a busca; uma nova lista sem o bairro lembrado não apaga a escolha feita depois |
| a | Bairro lembrado que não existe mais: a lembrança é apagada | atendido | `ride-search.ts:128-132`: um `effect` chama `esquecer()` quando há lembrança e `lembradoConferido() === null`. Provado em dois testes. O teste "um bairro lembrado que não existe mais abre como no CA4" confere `filtroLembrado()` igual a `null`. O teste "...só é esquecido quando a lista chega" mostra que a lembrança fica intacta antes da lista e some depois |

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA7: depois de **recarregar**, o último sentido e o último bairro já vêm marcados, e o resultado aparece | atendido | `ride-search.ts:42,50-78`. Teste "o sentido e o bairro lembrados vêm marcados, a busca já é feita com eles..." confere "Volta", o select em "1"/"Centro", `buscar` chamado 1 vez com `{return,'1'}` e 4 cartões. O caminho com a lista atrasada também é coberto ("com um filtro lembrado, nada é buscado nem esquecido antes da lista...") |
| CA7: o mesmo vale **ao sair da busca e voltar** | atendido | Teste "sair da busca e voltar abre com o último filtro marcado e busca com ele" (`/caronas`, depois `/inicio`, depois `/caronas`: "Volta", bairro "2", `buscar` chamado 1 vez) |
| CA7: escolher um filtro novo o lembra (o último escolhido) | atendido | `ride-search.ts:120-125`. Teste "sem bairro não lembra nada; escolher o bairro e depois trocar o sentido lembra cada filtro novo" |
| Decisão: só neste navegador, e não na conta | atendido | `filtro-busca.service.ts:4,23-29` (`localStorage`, chave `munte.filtroBusca`, como o plan.md:30 pede). Teste "o filtro lembrado vale para um service novo" |
| Decisão: "Limpar filtro" apaga a lembrança | atendido | `ride-search.ts:147-151`. Teste "'Limpar filtro' apaga a lembrança, e ela continua apagada" e `filtro-busca.service.spec.ts` ("esquecer apaga") |
| Decisão: um bairro lembrado que não existe mais abre como no CA4 | atendido | `ride-search.ts:54-58`. O teste confere "Ida", "Selecione", o texto do CA4, 0 cartões e `buscar` nunca chamado |
| Plano: `lembrar` grava, `ler` devolve, `esquecer` apaga | atendido | `filtro-busca.service.spec.ts:16-56` |
| Abandono "fecha a aba / sai no meio": na volta, o filtro lembrado já vem marcado | atendido | Os mesmos testes de recarregar e de sair e voltar |
| CA1–CA6, CA10 sem regressão | atendido | As suítes anteriores de `ride-search.spec.ts` passam. `localStorage.clear()` no `beforeEach`/`afterEach` impede que a lembrança vaze entre os testes |
| CA8, CA9 | fora desta tarefa | Tarefas 8 e 9 |

**Escopo:** o código mudou só nos 4 arquivos que o plano prevê:
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\filtro-busca.service.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\filtro-busca.service.spec.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts`

Além deles, o índice tem os três arquivos de parecer e decisões da rodada 1 em `specs/4-us02-busca-e-filtros/reviews/`, como o processo exige. O template, as rotas e o `db.json` não mudaram. Os termos seguem o glossário (`RideDirection` `'outbound' | 'return'`, `neighborhoodId`). A Seção 8 do architecture.md (a chave `munte.filtroBusca`) continua para o fechamento, como o plano diz.

## Apontamentos

Nenhum apontamento bloqueante.

Uma observação, só para a sua triagem. Não a conto como falha de conformidade, porque a spec não descreve o que acontece se o carona mexer no filtro antes de a lista de bairros chegar.

A correção do item 1 decide se o carona "ainda não mexeu" num campo pelo valor dele: se o campo ainda está no valor inicial, recebe o filtro lembrado (`ride-search.ts:68-69`). O comentário nas linhas 61-64 diz "o campo que o carona ainda não mexeu". Isso falha num caso estreito:
1. O filtro lembrado é `{return, '1'}` e a lista ainda está a caminho.
2. O carona marca "Volta" e depois "Ida" de novo. Para o código, o campo continua no valor inicial.
3. Quando a lista chega, a tela troca sozinha para "Volta".

É o mesmo tipo de perda do item 1, num caso bem menor. Nenhum teste cobre esse caminho. Quem decide se vale tratar é você, com o revisor de código, que é dono do item 1.

Arquivos revisados: os 4 listados no Escopo, mais `c:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\spec.md`, `c:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\plan.md` e os três arquivos `tarefa-07-*-r1.md` em `c:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\reviews\`.
