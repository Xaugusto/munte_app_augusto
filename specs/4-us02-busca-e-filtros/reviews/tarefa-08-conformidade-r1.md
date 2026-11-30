# Parecer de Conformidade — Tarefa 8

**Veredito:** APROVADO

Testes: rodei `npm test` pelo PowerShell (C: maiúsculo). Passaram 23 arquivos e 180 testes, sem nenhuma falha. Os avisos `ExperimentalWarning: localStorage` vêm do próprio Node e não indicam falha. Não consegui conferir a fase RED, porque o trabalho não está commitado e por isso não há como ver o teste falhando antes da implementação.

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA8: quando o servidor não responde (status 0), o erro vira `FalhaDeRedeError`, e os outros erros passam como estão | atendido | `apps/web/src/app/core/services/falha-de-rede.ts:8-14`; testes em `falha-de-rede.spec.ts:7,17,27,37` |
| CA8: a conversão acontece ao carregar os bairros (`listar`) | atendido | `apps/web/src/app/core/services/neighborhood.service.ts` (pipe `converterFalhaDeRede()`); testes em `neighborhood.service.spec.ts:50,58` |
| CA8: a conversão acontece ao carregar as ofertas (`buscar`) | atendido | `apps/web/src/app/core/services/ride-offer.service.ts` (pipe em `buscar`, depois do `map`); testes em `ride-offer.service.spec.ts:143,151` |
| CA8: aparece o texto exato "Não foi possível carregar as caronas. Verifique sua conexão e tente novamente." | atendido | `apps/web/src/app/features/passenger/ride-search/ride-search.html:15-17`; testes em `ride-search.spec.ts:112,364,732` |
| CA8: aparece o botão "Tentar novamente", que refaz o carregamento | atendido | `ride-search.html:19-25`, `ride-search.ts:207-209` (contador `tentativa`), `ride-search.ts:72-77` (refaz `listar` só enquanto a lista não chegou), `ride-search.ts:127-137` (refaz `buscar` com o mesmo filtro); testes em `ride-search.spec.ts` (bloco da linha 364, 2º teste; bloco da linha 732, 2º teste) |
| CA8: o filtro escolhido continua marcado durante a falha | atendido | O filtro (`app-ride-search-filter`, `ride-search.html:6-10`) fica fora do `@if (falhou())`. O teste do bloco da linha 732 confere sentido, bairro e lembrança. O teste do bloco da linha 364 confere o sentido marcado durante a falha dos bairros. |
| Abandono: "O servidor cai ao abrir a busca ou trocar o filtro. O app avisa, mantém o filtro e permite tentar de novo" | atendido | A falha nos bairros (ao abrir) e a falha nas ofertas (ao trocar o filtro) estão cobertas. A busca continua funcionando depois de uma falha: o `catchError` fica dentro do `switchMap` (`ride-search.ts:220-224`), e o teste "a busca continua viva" está no bloco da linha 732. |
| Fora de escopo: timeout próprio (só a falha reportada pelo navegador é tratada) | respeitado | Só `FalhaDeRedeError` vira aviso. Os outros erros são repassados (`ride-search.ts:41-45`). |
| Termos do glossário (`docs/architecture.md` §5) | sem divergência | `Neighborhood`, `RideOffer`, `RideDirection` (`outbound`/`return`) usados como no glossário |
| CA9 (Carregando…) | fora desta tarefa | O estado `carregando` está previsto no plano para outra tarefa. |

**Observação para a triagem (não bloqueante):** com um filtro lembrado (CA7) e a falha justamente nos bairros ao abrir a busca, a tela mostra "Ida" e "Selecione" até o "Tentar novamente" dar certo. A lembrança não se perde: ela continua gravada e volta marcada depois da nova tentativa, como prova o teste "a lembrança do filtro continua" (bloco da linha 364). O que a tela não mostra durante a falha é o sentido lembrado; o bairro lembrado também não aparece, mas sem a lista de bairros não haveria opção para marcar. Não considerei isso violação, porque o CA8 fala do filtro que "continua marcado", ou seja, de algo já marcado antes da falha, e nesse caso nada estava marcado ainda. Esse teste também não confere os rádios durante a falha. O comportamento está em `ride-search.ts:85-118`: o `lembradoConferido` fica `undefined` enquanto a lista não chega. Se o usuário entender que o sentido lembrado deveria aparecer já durante a falha, vira apontamento.

## Apontamentos

Nenhum apontamento bloqueante.

Revisei sem alterar nenhum arquivo. Usei o Bash só para `git diff` e `npm test`.
