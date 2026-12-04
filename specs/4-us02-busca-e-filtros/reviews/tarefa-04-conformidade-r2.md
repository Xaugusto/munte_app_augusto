# Parecer de Conformidade — Tarefa 4 (rodada 2)

**Veredito:** APROVADO

Testes: rodei `npm test` pelo PowerShell em `C:\Users\Gabriel\Desktop\munte_app\apps\web`. Passaram os 21 arquivos e os 141 testes. Os avisos `ExperimentalWarning: localStorage` são ruído do Node e não derrubam nenhum teste.

Diff lido inteiro com `git diff 22e7c27406f00c0ae25ecf06893df520880091ce`.

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA1: só os 3 pontos do bairro escolhido | atendido | `apps/web/src/app/features/passenger/ride-search/ride-search.ts` (`grupos`). O teste em `ride-search.spec.ts` compara a lista de pontos com `toEqual` exato (Praça, Igreja, Terminal), então um ponto de outro bairro faria o teste falhar. Os grupos são encontrados por `[aria-labelledby]`, e no app esse atributo só aparece em `login.html:54`, que não está nesta tela, e no `ride-search.html:17`. Nenhum elemento estranho entra na contagem. |
| CA1 (decisão): agrupado na ordem dos pontos | atendido | O `ride-search.ts` ordena por `order`. No spec, os pontos do Centro estão fora de ordem de propósito (2, 3, 1). |
| CA1 (decisão): dentro de cada ponto, ofertas em ordem de horário | atendido | O `filter` mantém a ordem que vem do service (Tarefa 3). Em `ride-search.spec.ts`, o `conferirCartoes` confere cada cartão pela posição e o `toHaveLength` confere quantos são: 07:15 antes de 08:00 na Praça, 07:00 antes de 07:30 na Igreja. |
| CA1 (decisão): cartão com o e-mail do motorista | atendido | `ride-offer-card.html:5` (`driverId`). Testado em `ride-offer-card.spec.ts` e no teste da tela. |
| CA1 (decisão): horário "01/12 às 07:30", montado em hora local | atendido | `ride-offer-card.html:6-8`. As datas dos dois specs são montadas com `new Date(2026, 11, 1, 7, 30)`. |
| CA1 (decisão): "1 vaga" ou "3 vagas" | atendido | `ride-offer-card.ts:14-17`. O spec do cartão confere o plural e o singular. O teste do singular também tem `not.toContain('vagas')`. |
| CA1 (decisão): ponto sem oferta mostra "Nenhuma carona neste ponto." | atendido | `ride-search.html` (`@empty`). O Terminal tem `cartoes: []` e `vazio: true`, e os pontos com oferta têm `vazio: false`. |
| CA1 (decisão): só "Disponível" e horário futuro | fora desta tarefa | Tarefa 3 (`RideOfferService.buscar`). |
| CA2, CA6, CA7, CA8, CA9 | fora desta tarefa | Tarefas 5 a 9. |

## Itens aceitos na rodada 1
| # | Situação | Evidência |
| --- | --- | --- |
| 1: testes presos à estrutura do DOM | atendido, e os testes provam o mesmo de antes | Os dois specs passaram a ler o texto por `textContent`, com os espaços normalizados (`replace(/\s+/g, ' ')`), e procuram cada informação com `toContain`. Não há mais `children` nem `parentElement`: o grupo é encontrado pelo `aria-labelledby` e o título pelo `id`. A lista de pontos continua exata (`toEqual`). Os cartões continuam conferidos pela posição e pela quantidade, e o total de cartões continua conferido (`toHaveLength(4)`). Por isso a ordem e o agrupamento do CA1 seguem provados como antes. |
| a: comentário do `@defer` impreciso | atendido | O comentário em `ride-search.html` agora diz que, sem gatilho, o `@defer` usa "on idle" e baixa o código assim que o navegador fica ocioso depois de escolhido um bairro. Isso é o que o código faz. |
| b: o `@loading` com o mesmo texto do CA9 | atendido | O `@loading` agora mostra "Preparando os resultados…". O texto "Carregando caronas…" fica livre para a Tarefa 9, e um teste do CA9 não pode mais passar por causa do `@defer`. |

## Escopo
- O diff mexe só nos arquivos previstos no plano: `ride-offer-card.{ts,html,spec.ts}` e `ride-search.{ts,html,spec.ts}`. Também estão no índice os pareceres e as decisões da rodada 1, em `specs/.../reviews/`, como manda a regra 7.
- Nada foi feito além do que a spec pede. O cartão ainda não emite `selecionada`, o que é o certo, porque isso é do CA6, na Tarefa 6. O `DeferBlockBehavior.Manual` no teste segue o que o plano escreve no ID9.
- Duas observações, que não bloqueiam:
  - O texto do ID9 no `plan.md` (linha 24) ainda diz `@loading { Carregando caronas… }` e que o cartão "só é baixado quando aparece o primeiro resultado". O código segue as decisões a e b, e não esse texto. A divergência foi decidida pelo usuário no `tarefa-04-decisoes-r1.md`, mas o plano ficou desatualizado. Atualizar ou não fica com o usuário.
  - No teste da tela, procurar "1 vaga" com `toContain` também aceitaria "1 vagas". O singular está provado com exatidão no `ride-offer-card.spec.ts`, então o CA1 continua coberto.

## Apontamentos
(nenhum)

Arquivos revisados:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-offer-card\ride-offer-card.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-offer-card\ride-offer-card.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-offer-card\ride-offer-card.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\reviews\tarefa-04-decisoes-r1.md
