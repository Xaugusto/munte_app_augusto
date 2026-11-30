# Auditoria Final: Issue #4 (US02, busca e filtros)

**Veredito:** NÃO PRONTO

Falta uma decisão sua: uma combinação de CA7 com CA9 não foi atendida. O resto da história está entregue. A suíte inteira passa (23 arquivos, 183 testes, rodados pelo PowerShell com `C:`) e o lint também (`eslint .` sem erros).

## Critérios de aceite da spec
| # | Critério | Situação | Evidência (arquivo:linha / teste) |
| --- | --- | --- | --- |
| CA1 | Os 3 pontos do bairro, na ordem; cartões com e-mail, "dd/MM às HH:mm" e "1 vaga"/"N vagas"; só "Disponível" e horário futuro; "Nenhuma carona neste ponto." | Atendido | `ride-offer.service.ts` `buscar` (status=available, _sort, filtro `Date.parse > Date.now()`); `ride-search.ts:150-164`; `ride-search.html:57-69`; `ride-offer-card.html`, `ride-offer-card.ts:16-19`; testes `ride-search.spec.ts:571`, `ride-offer-card.spec` (CA1 x2), `ride-offer.service.spec` (CA1/CA5, CA1 horário passado) |
| CA2 | "Nenhuma carona encontrada" com "Ver a Volta/Ida" e "Limpar filtro"; os pontos não aparecem | Atendido | `ride-search.html:33-53`; `ride-search.ts:171-210`; testes `ride-search.spec.ts:607, 621, 644` |
| CA3 | Link "Buscar caronas" na barra e na gaveta | Atendido | `header.ts` (links), `header.html:7,42`; teste `header.spec` "CA3 (US02)" |
| CA4 | Estado inicial: "Ida", "Selecione" e "Escolha um bairro para ver as caronas." | Atendido | `ride-search.ts:41`, `ride-search.html:74-76`; teste `ride-search.spec.ts:140` |
| CA5 | Atualiza na hora, sem botão | Atendido | `ride-search.ts:131-141`; testes `ride-search.spec.ts:521, 532` |
| CA6 | O cartão abre `/ofertas/<id>` | Atendido | `ride-search.ts:219-221`; teste `ride-search.spec.ts:664` |
| CA7 | Lembra o último filtro; "Limpar" apaga; bairro inexistente abre como CA4 | Atendido no geral, com a ressalva da pendência 1 | `filtro-busca.service.ts`; `ride-search.ts:176-191`; testes `ride-search.spec.ts:195, 211, 283-346, 688, 701, 712` |
| CA8 | Aviso e "Tentar novamente"; o filtro continua marcado (bairros e ofertas) | Atendido | `falha-de-rede.ts`; `neighborhood.service.ts`; `ride-search.ts:43-49, 143-146, 214-216`; `ride-search.html:12-27`; testes `ride-search.spec.ts:412, 430, 735, 751, 770` |
| CA9 | "Carregando caronas…" enquanto o servidor não responde | Parcial: atendido na espera pelas ofertas, não na espera pelos bairros quando há filtro lembrado (pendência 1) | `ride-search.ts:167, 233`; `ride-search.html:29-32`; testes `ride-search.spec.ts:800, 820, 841` |
| CA10 | Sem sessão, vai para a tela Entrar | Atendido | `app.routes.ts` (rota `caronas` com `canActivate: [authGuard]`); teste `ride-search.spec.ts:130` |

## Pendências que bloqueiam o PR
1. **Quem volta à busca com rede lenta vê a tela do CA4, e não "Carregando caronas…" nem o filtro lembrado.**
   - **O que acontece:** enquanto a lista de bairros não chega, `lembradoConferido` vale `undefined`. Com isso, `direction` e `neighborhoodId` ficam no valor inicial e o template cai no ramo `@else`. A tela mostra "Ida", "Selecione" e "Escolha um bairro para ver as caronas.", mesmo com um filtro lembrado, e mesmo que o lembrado seja "Volta".
   - **Evidência:**
     - `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts:94-97` (`if (!this.bairrosChegaram()) return undefined;`) e `:109-122`.
     - `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html:28` e `:74-75`.
     - O teste `ride-search.spec.ts:283-287` confirma esse estado intermediário: `bairroMarcado()` vale `''` antes da lista. Ele não confere o texto da tela.
   - **O que fere na spec:**
     - CA9 (`spec.md:33`): "Dado que a busca está esperando a resposta do servidor, quando o resultado ainda não chegou, então aparece 'Carregando caronas…'".
     - Abandono no meio (`spec.md:54`): "A rede está lenta e a resposta demora. A tela mostra 'Carregando caronas…'".
     - CA7 (`spec.md:30`): "o último sentido e o último bairro escolhidos já vêm marcados". E a tela mostrada é a do CA4, que pressupõe "sem filtro lembrado" (`spec.md:26`).
   - **Situação da triagem:** o caso foi apontado duas vezes como observação não bloqueante, em `reviews/tarefa-09-conformidade-r1.md` (Observação 1) e, para a falha dos bairros, em `reviews/tarefa-08-conformidade-r1.md`. Como não houve apontamento formal, não existe `tarefa-09-decisoes-r1.md`, e você nunca decidiu sobre isso.
   - **O que resolve (a decisão é sua):**
     - corrigir em uma rodada 2 da Tarefa 9 (a tarefa só teve r1); ou
     - recusar com justificativa registrada (por exemplo, "a espera pelos bairros fica fora do CA9") e, se for o caso, abrir uma Issue de manutenção.
   - Sem uma das duas, o PR afirma CA9 e CA7 completos sem que isso seja verdade.

## Observações (não bloqueiam)
- **Dívida do "Assume que":**
  - #35 tem `// TODO #35` em `ride-search.ts:72`.
  - #25 (json-server) tem o TODO em `core/config/api.config.ts:1`.
  - #25 (motorista pelo e-mail) tem `// TODO #25` em `ride-offer.service.ts:19` (no `criar`). No ponto em que o e-mail aparece, `ride-offer-card.ts:5`, há só o comentário "(o e-mail, até a #25)", sem a marca `TODO #25`. Vale trocar para facilitar a busca na Entrega 3.
- **Issues #25, #35 e #36:** não conferi se estão abertas no GitHub, porque o despacho limitou o Bash a git diff e testes. Confirme antes do PR. A #36 é citada em `falha-de-rede.ts:7` como a migração das cópias antigas da regra `status === 0`.
- **Escopo:** a Tarefa 1 (Shell como rota pai, ID18) não foi pedida pela spec, mas veio do plano aprovado. Ela não muda comportamento (os testes da US12 e da US01 foram só adaptados à casca: `login.spec.ts`, `ride-offer-form.spec.ts`, `app.spec.ts`) e está documentada na arquitetura. Explique isso no PR.
- **Linha a mais no índice:** o `specs/README.md` também corrige a linha da #3 ("mesclada na develop pelo PR #38"). É pequena e não esconde nada, mas vale citar no PR.
- **Processo:** as tarefas 2, 3, 5, 6, 8 e 9 foram aprovadas na r1 sem apontamento, e as tarefas 1, 4 e 7 aprovadas na r2. Os arquivos de decisões existentes (r1 das tarefas 1, 4 e 7) batem com isso. Nenhuma tarefa passou de 2 rodadas.

## Documentação
- **prd.md:** ok. US02 aparece como `Live`, CA1 e CA2 marcados, com o histórico 1.4.2. Isso segue o mesmo costume da US01 (1.4.1). Se a pendência 1 for corrigida, nada muda aqui.
- **architecture.md:** ok.
  - A árvore da Seção 4 cita o Shell em `shared/components/`.
  - O ID18 descreve a casca como rota pai e o App só com `<router-outlet />`, o que bate com `app.routes.ts` e `app.html`.
  - A Seção 8 registra `munte.filtroBusca` com o formato `{ direction, neighborhoodId }`, que bate com `filtro-busca.service.ts`.
  - `features/passenger/` já estava previsto (linha 80).
  - Não há entidade nem contrato novo: `FiltroBusca` é tipo de tela, e o GET `/rideOffers` usa as entidades já documentadas.
- **specs/README.md:** ok. A #4 está como "implementada; 9 tarefas concluídas; aguarda auditor final e PR".

## Matéria-prima para a seção "O que este PR faz e por quê"
- Nova tela `/caronas` (link "Buscar caronas" na barra e na gaveta, protegida pelo `authGuard`). Nela o carona escolhe o sentido e o bairro, sem botão de confirmar, e vê os 3 pontos do bairro com cartões (e-mail do motorista, horário, vagas) só de ofertas "Disponível" e futuras.
- Quando o bairro não tem nenhuma oferta, a tela mostra "Nenhuma carona encontrada" com "Ver a Volta/Ida" e "Limpar filtro". Tocar num cartão abre os detalhes da US01.
- O último filtro fica no `localStorage` deste navegador (`munte.filtroBusca`). "Limpar filtro" e um bairro que não existe mais apagam essa lembrança.
- Caminhos tristes: com o servidor fora do ar aparecem o aviso e "Tentar novamente", sem perder o filtro. Isso usa um operador novo, `converterFalhaDeRede`, que troca o status 0 por `FalhaDeRedeError`. Durante a espera pelas ofertas aparece "Carregando caronas…".
- A casca (Header, `<main>`, Footer) virou o componente `Shell`, rota pai das telas (ID18). O App ficou só com o `<router-outlet />`.

## Arquivos relevantes
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-offer-card\ride-offer-card.ts
- C:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\spec.md
- C:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\reviews\tarefa-09-conformidade-r1.md
- C:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\reviews\tarefa-08-conformidade-r1.md
