# Parecer de Conformidade — Tarefa 9 (rodada 1)

**Veredito:** APROVADO

A Tarefa 9 atende ao CA9. Não há apontamento bloqueante. Os testes rodam e passam: rodei `npm test` pelo PowerShell com `C:` maiúsculo e deu 23 arquivos e 183 testes aprovados, nenhuma falha.

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA9: enquanto a busca espera a resposta do servidor, aparece "Carregando caronas…" | atendido | `apps/web/src/app/features/passenger/ride-search/ride-search.ts:233` (`startWith({ estado: 'carregando' })`), `:167` (`carregando`), `ride-search.html:29-32` |
| CA9: ... e não aparece "Nenhuma carona encontrada" | atendido | `ride-search.html:29-33`: o `@if (carregando())` vem antes do `@else if (semResultado())`, e `semResultado` só vale com estado `ok` (`ride-search.ts:171-174`) |
| Plano, Tarefa 9: com a busca pendente (um `Subject`) o aviso aparece, e some quando a resposta chega | atendido, provado por teste | `ride-search.spec.ts:801-819`. O teste confere o aviso, a ausência de "Nenhuma carona encontrada", de "Escolha um bairro…" e das seções de ponto, e que não há bloco `@defer` (o aviso não é o `@loading`). Depois da resposta, confere que o aviso sumiu e que há 4 cartões. |
| CA9 numa troca de filtro com "Nenhuma carona encontrada" na tela | atendido, provado por teste | `ride-search.spec.ts:821-840`. A mensagem antiga e os atalhos "Ver a Ida" e "Limpar filtro" somem durante a espera e voltam quando chega uma resposta vazia. |
| CA9 junto com CA8: "Tentar novamente" passa pela espera | atendido, provado por teste | `ride-search.spec.ts:842-858` e `ride-search.html:12` (o aviso de falha sai porque `resultado` deixa de ser `erro`) |
| CA8 continua funcionando (sem regressão) | atendido | `ride-search.ts:144-146` não mudou. As suítes do CA8 passam. |
| CA1, CA2, CA4, CA5, CA6, CA7, CA10 | fora desta tarefa (sem regressão: as suítes passam) | — |
| Escopo: nada além do que o CA9 pede | atendido | O diff mexe só nos 3 arquivos previstos no plano. O `role="status"` é só semântica do aviso pedido. Não usa termos novos fora do glossário. |

## Apontamentos
(nenhum bloqueante)

## Observação não bloqueante (para a triagem do usuário, não reprova)
1. **Durante a espera pela lista de bairros, com um filtro lembrado, a tela mostra "Escolha um bairro para ver as caronas." e não "Carregando caronas…"**. Ver `ride-search.html:74-75`, mais `ride-search.ts:94-97` e `:116-121`.
   - Trecho da spec relacionado: CA9, "Dado que a busca está esperando a resposta do servidor, quando o resultado ainda não chegou, então aparece 'Carregando caronas…'". E o "Abandono no meio": "A rede está lenta e a resposta demora. A tela mostra 'Carregando caronas…'".
   - O que eu vi: enquanto `listar()` não responde, `lembradoConferido` fica `undefined` e `neighborhoodId` continua `''`. A tela cai no `@else` do CA4. O próprio teste `ride-search.spec.ts:283-287` confirma esse estado: nada foi buscado e o bairro está em `''`.
   - Por que não reprova: o CA9 fala de "o resultado", e a parte negativa ("e não 'Nenhuma carona encontrada'") é cumprida, porque a tela não diz que o bairro está vazio. A Tarefa 9 do plano também limita a prova à busca de ofertas pendente.
   - Por que mencionar: só o CA9 cobre a espera pelo servidor, e o CA8 trata explicitamente "os bairros ou as ofertas". Com rede lenta, quem tem filtro lembrado vê por um instante o texto do CA4, como se a lembrança do CA7 tivesse sido perdida.
   - Cabe ao usuário decidir se isso está dentro do CA9 ou se fica como está.

## Arquivos
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts
- C:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\spec.md
