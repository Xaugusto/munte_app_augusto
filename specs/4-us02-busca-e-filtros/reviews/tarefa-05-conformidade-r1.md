# Parecer de Conformidade — Tarefa 5

**Veredito:** APROVADO

Rodei a suíte pelo PowerShell (`C:\Users\Gabriel\Desktop\munte_app\apps\web`, `npm test`): 21 arquivos e 144 testes passaram, incluindo os 3 testes novos do CA2. Os avisos `ExperimentalWarning: localStorage is not available` aparecem no ambiente do Node e não fazem nenhum teste falhar.

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA2: num bairro sem oferta no sentido escolhido, aparece "Nenhuma carona encontrada" (o texto é igual ao da spec, sem ponto final) | atendido | `ride-search.html:13-16`, `ride-search.ts:69-72` (`semResultado`: estado `ok` com a lista vazia); teste em `ride-search.spec.ts:295` |
| CA2, decisão da equipe: nesse caso os 3 pontos não aparecem um a um, só a mensagem com os atalhos | atendido | O aviso fica fora do `@defer`, no ramo `@if (semResultado())` de `ride-search.html:13`. O teste em `ride-search.spec.ts:295-307` confere que não há nenhum `section[aria-labelledby]`, nem "Nenhuma carona neste ponto.", nem o nome de nenhum dos 3 pontos. Antes da mudança, o `@defer` renderizado mostraria as seções, então o teste falhava (RED coerente) |
| CA2: o atalho "Ver a Volta" / "Ver a Ida" é sempre o sentido oposto, troca o sentido e mantém o bairro | atendido | `ride-search.ts:75-82`, `ride-search.html:18-24`. O teste em `ride-search.spec.ts:309-330` confere a busca refeita com `{ direction: 'return', neighborhoodId: '1' }`, o rádio "Volta" marcado, o `select` ainda em `'1'` e o atalho trocado para "Ver a Ida". Depois faz o caminho de volta para Ida |
| CA2: "Limpar filtro" volta ao estado inicial do CA4 | atendido | `ride-search.ts:85-88`, `ride-search.html:25-31`. O teste em `ride-search.spec.ts:332-349` confere "Ida" marcado, o bairro em `''` / "Selecione", o texto "Escolha um bairro para ver as caronas.", nenhum cartão, a mensagem do CA2 sumida e nenhuma busca a mais |
| CA5 (a troca pelo atalho busca de novo, sem botão de confirmar) | atendido (reaproveitado) | `alternarSentido` só muda o signal `direction`, e o `switchMap` da Tarefa 3 faz a nova busca. O teste confere `toHaveBeenCalledTimes(2)` e depois `(3)` |
| CA7, decisão da equipe: "Limpar filtro" apaga a lembrança | fora desta tarefa | Está previsto na Tarefa 7 do `plan.md` (o `FiltroBuscaService.esquecer`) |
| CA9: não mostrar "Nenhuma carona encontrada" enquanto a busca espera o servidor | fora desta tarefa | Está previsto na Tarefa 9 (o estado `carregando`) |

**Escopo:** o diff mexe só nos 3 arquivos previstos (`features/passenger/ride-search/ride-search.{ts,html,spec.ts}`). Não traz nenhum comportamento que a spec não peça. No teste do CA1, os ajustes não mudam o que ele prova:
- o seletor ficou mais restrito (`section[aria-labelledby]`), para não contar outros elementos;
- os helpers `texto` e `carregarResultado` subiram para o escopo comum;
- a contagem de blocos `@defer` agora fica dentro do próprio teste do CA1, em `ride-search.spec.ts:263`.

Os nomes novos (`semResultado`, `alternarSentido`, `limparFiltro`, `rotuloDoSentidoOposto`) seguem o `plan.md` e não entram em conflito com o glossário do `docs/architecture.md` (`RideDirection` 'outbound' | 'return').

## Apontamentos

Nenhum apontamento bloqueante.

Arquivos revisados:
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts`
- `c:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\spec.md`
- `c:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\plan.md`
