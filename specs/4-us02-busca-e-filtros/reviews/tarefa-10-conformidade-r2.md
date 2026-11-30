# Parecer de Conformidade — Tarefa 10, rodada 2

**Veredito:** APROVADO

O apontamento 1 da rodada 1 está resolvido e não encontrei regressão no CA4, CA7, CA8 ou CA9. A suíte passa no PowerShell com `C:`: 23 arquivos e 188 testes, todos verdes. Na rodada 1 eram 185; os 3 testes novos são os do "Tentar novamente" nos bairros.

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| Apontamento 1 da r1 / CA9 (`spec.md:33`): na nova espera pela lista de bairros depois de "Tentar novamente", aparece "Carregando caronas…" e não o aviso de falha | atendido | `ride-search.ts:80-82`: `startWith(undefined)` dentro do `switchMap` põe `bairrosRecebidos` de volta em `undefined`, então `falhou()` (`:147-149`) fica falso e `carregando()` (`:173-177`) fica verdadeiro. Teste em `ride-search.spec.ts:512-537`, que também confere que o botão "Tentar novamente" sumiu |
| Mesma espera com filtro lembrado: o rádio fica em "Ida", o bairro em "Selecione" e a lembrança não é tocada (como você decidiu). Quando a lista chega, o lembrado vem marcado e a busca é feita | atendido | teste em `ride-search.spec.ts:539-570`, que checa `sentidoMarcado`, `select.value`, `buscar` não chamado, `filtroLembrado()` intacto, e depois "Volta" com `'1'` e `buscar` chamado 1 vez |
| Abandono no meio (`spec.md:53-54`): o servidor cai, volta e falha de novo. A falha volta, com o botão, e a lembrança continua | atendido | teste em `ride-search.spec.ts:572-586` |
| CA9 na primeira carga dos bairros, sem e com lembrança (o que a tarefa pede) | atendido | `ride-search.ts:175`; `ride-search.html:28-31`; testes em `ride-search.spec.ts:367-385` e `:387-407` |
| CA4 (`spec.md:26`): quando a lista chega sem lembrança, a tela mostra "Ida", "Selecione", o texto do CA4, nenhum cartão e nenhuma busca | atendido | `ride-search.html:74-76`; testes em `ride-search.spec.ts:375-384` e `:526-536` |
| CA7 (`spec.md:30-31`): o lembrado só é aplicado quando a lista chega (`bairrosChegaram` exige um array; `null` e `undefined` não contam) | atendido | `ride-search.ts:92`, `:97-106` |
| CA8 (`spec.md:32`): a falha dos bairros (`null`) mostra o aviso e não "Carregando caronas…"; a falha das ofertas continua igual | atendido | `ride-search.ts:147-149`; `@if (falhou())` vem primeiro em `ride-search.html:12`; testes em `ride-search.spec.ts:462-466` e no bloco `:870` |
| CA9 nas ofertas (Tarefa 9) continua valendo | atendido | A condição `neighborhoodId() !== ''` em `ride-search.ts:176` faz o mesmo que o `@if` aninhado que saiu do template. O bloco de testes em `ride-search.spec.ts:922` está verde |
| Escopo: só os 3 arquivos previstos, sem comportamento que a spec não pediu | atendido | `git diff 231ec78 -- apps/web` toca só `ride-search.{ts,html,spec.ts}` |

## Apontamentos
(nenhum)

## Observações (não bloqueiam)
- Não confirmei que os 3 testes novos falhavam antes da mudança, porque o revisor não pode reverter arquivos. Pela leitura, falhavam: sem `startWith(undefined)`, `bairrosRecebidos` ficava em `null` durante a nova espera. Com isso `falhou()` seguia verdadeiro, e `toContain(CARREGANDO)` em `ride-search.spec.ts:520` falharia.
- O terceiro teste novo (a nova tentativa também falha) vai além do "Teste primeiro" da tarefa. Ele só confirma um comportamento do CA8 que já existia e não acrescenta código de produção, então não é escopo inflado.

## Arquivos relevantes
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts
- C:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\spec.md
- C:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\reviews\tarefa-10-conformidade-r1.md
- C:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\reviews\tarefa-10-decisoes-r1.md

Lista de apontamentos bloqueantes: nenhum.
