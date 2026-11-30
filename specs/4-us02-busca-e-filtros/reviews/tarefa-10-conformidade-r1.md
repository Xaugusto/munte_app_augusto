# Parecer de Conformidade — Tarefa 10

**Veredito:** APONTAMENTOS (REPROVADO, com 1 apontamento bloqueante)

A suíte passa: rodei pelo PowerShell com `C:` e deram 23 arquivos e 185 testes, todos verdes. Antes eram 183; os 2 novos são os testes do CA9 desta tarefa. O caso que a tarefa pede (a primeira carga dos bairros) está entregue e bem provado. Fica de fora uma espera pela lista de bairros: a que vem depois de "Tentar novamente".

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA9: enquanto a lista de bairros ainda não chegou, sem filtro lembrado, aparece "Carregando caronas…" e não o texto do CA4 | atendido | `ride-search.ts:170-174` (`bairrosRecebidos() === undefined`); `ride-search.html:28-31`; teste `ride-search.spec.ts:367-385` |
| CA9 com CA7: enquanto a lista de bairros não chegou, com filtro lembrado, aparece "Carregando caronas…" e não o texto do CA4. O rádio fica em "Ida" e o bairro em "Selecione", como você decidiu | atendido | `ride-search.ts:94-97, 170-174`; teste `ride-search.spec.ts:387-395` |
| Quando a lista chega, o aviso some. Sem lembrança, a tela fica como no CA4 | atendido | teste `ride-search.spec.ts:375-384` (confere "Ida", "Selecione", o texto do CA4, nenhum cartão e nenhuma busca) |
| CA7: quando a lista chega, o sentido e o bairro lembrados aparecem marcados e a busca é feita | atendido | teste `ride-search.spec.ts:397-406` ("Volta", bairro `'1'`, `buscar` chamado 1 vez com `{return, '1'}`) |
| CA8: a falha dos bairros (null) mostra o aviso de falha, e não "Carregando caronas…" | atendido | `ride-search.ts:144-146` (o `falhou` vem antes no template, `ride-search.html:12`); teste `ride-search.spec.ts:465-466` |
| CA9 nas ofertas (Tarefa 9) continua valendo depois da mudança | atendido | `ride-search.ts:173`; testes `ride-search.spec.ts:847, 867, 888` verdes |
| CA9: na nova espera pela lista de bairros depois de "Tentar novamente", aparece "Carregando caronas…" | não atendido | ver apontamento 1 |
| Escopo: nada além do pedido. O diff mexe só nos 3 arquivos previstos, e os termos seguem os do código existente | atendido | `git diff 231ec78 -- apps/web` |

## Apontamentos
1. **Depois de uma falha dos bairros, "Tentar novamente" deixa na tela o aviso de falha durante toda a nova espera. "Carregando caronas…" não aparece.** Isso vale com e sem filtro lembrado. Veja `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts:76-81`, `:144-146` e `:170-174`.
   Critério violado: CA9 (`spec.md:33`), "Dado que a busca está esperando a resposta do servidor, quando o resultado ainda não chegou, então aparece 'Carregando caronas…'". Também o abandono no meio (`spec.md:53-54`): o servidor cai ao abrir a busca e depois volta lento. A tarefa diz que cobre "CA9 (a espera pela lista de bairros)", e a espera depois de "Tentar novamente" também é uma espera por essa lista.
   Evidência:
   - Depois da falha, `bairrosRecebidos` vale `null`.
   - "Tentar novamente" sobe `tentativa`, e o `switchMap` (`ride-search.ts:79`) assina um novo `listar()`. Esse fluxo não tem `startWith(undefined)`, então o signal fica em `null` enquanto a resposta não chega.
   - Com isso, `falhou()` continua `true` (`ride-search.ts:145`). O template (`ride-search.html:12`) segue mostrando "Não foi possível carregar as caronas…" e o botão. O novo ramo `carregando()` (`ride-search.html:28`) nunca é alcançado, porque `bairrosRecebidos() === undefined` não volta a valer.
   - Nas ofertas, o caso equivalente foi tratado e testado. Lá, `startWith({ estado: 'carregando' })` fica em `ride-search.ts:240`, e o teste `ride-search.spec.ts:888-905` ("'Tentar novamente' também passa pela espera…") cobre isso. Nos bairros, o único teste do "Tentar novamente" (`ride-search.spec.ts:479-495`) devolve a lista na hora (`of(BAIRROS)`), então não exercita a espera.
   - Cabe a você decidir: ou a espera depois de "Tentar novamente" entra na Tarefa 10, ou fica de fora com justificativa. O texto "Teste primeiro" da tarefa só descreve a primeira carga, mas a linha "Cobre" e o CA9 não fazem essa distinção.

## Observações (não bloqueiam)
- Não consegui confirmar que os 2 testes novos falhavam antes da mudança, porque não posso reverter arquivos. Pela leitura do template anterior, falhavam: com `neighborhoodId() === ''`, a tela caía no `@else` com o texto do CA4. Então a asserção `toContain(CARREGANDO)` em `ride-search.spec.ts:370` e `:390` falharia.

## Arquivos relevantes
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts
- C:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\spec.md
