# Auditoria Final: Issue #4 (US02, busca e filtros), rodada 2

**Veredito:** PRONTO PARA PR

A pendência 1 da r1 está resolvida e não encontrei regressão. A suíte inteira passa no PowerShell com `C:`: 23 arquivos e 188 testes. Na r1 eram 183; os 5 novos são da Tarefa 10. O `npm run lint` (`eslint .`) também passa, sem erros.

Comparei o diff inteiro (`81e25ed..HEAD`, 16 commits) contra o `spec.md` original. A spec só mudou depois da criação na linha de `status`, no commit `7b26e70`, de autoria do usuário.

## Critérios de aceite da spec
| # | Critério | Situação | Evidência (arquivo:linha / teste) |
| --- | --- | --- | --- |
| CA1 | Os 3 pontos na ordem; cartões com e-mail, "dd/MM às HH:mm" e "1 vaga"/"N vagas"; só "Disponível" e futuras; "Nenhuma carona neste ponto." | Atendido | `ride-offer.service.ts` `buscar` (status=available, `_sort`, filtro `Date.parse > Date.now()`); `ride-search.ts:153-167`; `ride-search.html:57-69`; `ride-offer-card.html`, `ride-offer-card.ts:10-13`; testes `ride-search.spec.ts:709`, `ride-offer-card.spec.ts` (CA1 x2), `ride-offer.service.spec.ts` (CA1/CA5 e CA1 horário passado) |
| CA2 | "Nenhuma carona encontrada" com "Ver a Volta/Ida" e "Limpar filtro"; sem os pontos | Atendido | `ride-search.html:33-53`; `ride-search.ts:181-220`; testes `ride-search.spec.ts:745, 759, 782` |
| CA3 | Link "Buscar caronas" na barra e na gaveta | Atendido | `header.ts:22`; teste `header.spec.ts` "CA3 (US02)" |
| CA4 | "Ida", "Selecione" e "Escolha um bairro para ver as caronas.", sem ofertas | Atendido | `ride-search.ts:41`; `ride-search.html:74-76`; teste `ride-search.spec.ts:143` |
| CA5 | Atualiza na hora, sem botão | Atendido | `ride-search.ts:134-144`; testes `ride-search.spec.ts:659, 670` |
| CA6 | O cartão abre `/ofertas/<id>` | Atendido | `ride-search.ts:229-231`; teste `ride-search.spec.ts:802` |
| CA7 | Lembra o último filtro; "Limpar" apaga; bairro inexistente abre como no CA4 | Atendido | `filtro-busca.service.ts`; `ride-search.ts:88-125, 189-201, 216-220`; testes `ride-search.spec.ts:198, 214, 286-364, 826, 839, 850` |
| CA8 | Aviso e "Tentar novamente"; o filtro continua marcado (bairros e ofertas) | Atendido | `falha-de-rede.ts`; `neighborhood.service.ts`; `ride-search.ts:45-49, 147-149, 224-226`; `ride-search.html:12-27`; testes `ride-search.spec.ts:459, 479, 569, 873, 889, 908` |
| CA9 | "Carregando caronas…" enquanto o servidor não responde, e não "Nenhuma carona encontrada" | Atendido (era Parcial na r1) | `ride-search.ts:77-84` (`startWith(undefined)` no `switchMap` dos bairros), `:173-177` (`carregando` cobre os bairros e as ofertas); `ride-search.html:28-31`; testes `ride-search.spec.ts:367, 387` (primeira carga, sem e com lembrança), `:511, 538, 569` ("Tentar novamente" nos bairros), `:936, 956, 977` (ofertas) |
| CA10 | Sem sessão, vai para a tela Entrar | Atendido | `app.routes.ts:35-38` (`caronas` com `canActivate: [authGuard]`); teste `ride-search.spec.ts:133` |

**Pendência 1 da r1:** resolvida. Antes, quem voltava à busca com a rede lenta via a tela do CA4. Agora vê "Carregando caronas…", sem e com filtro lembrado, e o lembrado é aplicado quando a lista de bairros chega.

A Tarefa 10 foi além do que a r1 apontava e cobriu também a espera depois de "Tentar novamente" nos bairros. Esse foi o apontamento 1 de `tarefa-10-conformidade-r1.md`, aceito em `tarefa-10-decisoes-r1.md` e corrigido na r2.

**Regressão:**
- Comportamento: nenhuma. O ramo `carregando` só vale para as ofertas quando há bairro escolhido (`ride-search.ts:176`), o que mantém o comportamento da Tarefa 9. O `falhou()` continua antes de `carregando()` no template (`ride-search.html:12, 28`).
- Testes: todos os testes de CA1 a CA10 continuam verdes.

## Pendências que bloqueiam o PR
Nenhuma.

## Observações (não bloqueiam; confira antes do PR)
1. **Filtro lembrado na tela durante a espera ou a falha dos bairros.** Enquanto a lista de bairros não chega, ou quando ela falha, os rádios mostram "Ida" e o bairro mostra "Selecione", mesmo que o lembrado seja "Volta" (`ride-search.ts:97-100, 112-125`). O lembrado aparece marcado quando a lista chega, e a lembrança não se perde (testes `ride-search.spec.ts:387, 479, 538`).
   - Para o caso da espera: o plano da Tarefa 10 foi aprovado nesse formato ("sem mexer no filtro"), e `tarefa-10-conformidade-r1.md` cita que o usuário decidiu assim.
   - Para o caso da falha dos bairros: a observação de `tarefa-08-conformidade-r1.md` nunca recebeu uma decisão escrita.
   - Não conto como violação do CA7 nem do CA8. O CA7 se cumpre quando o resultado aparece. No CA8, nada estava marcado antes da falha. E o `<select>` não tem opção para marcar sem a lista.
   - Vale uma frase no PR, ou na defesa, dizendo que a decisão foi sua.
2. **Forma da aceitação na Tarefa 10.** A justificativa em `tarefa-10-decisoes-r1.md` diz: "O usuário pediu para fazer o que for necessário para deixar a história pronta". Isso parece uma autorização geral, e não a triagem daquele apontamento.
   - O constitution §7 pede que o usuário aceite ou recuse **cada** apontamento.
   - Confirme que a aceitação foi sua. Se quiser, deixe isso explícito no PR.
3. **Dívida declarada:** os três "Assume que" têm TODO.
   - #25 (json-server): `api.config.ts:1`.
   - #35 (bairros de exemplo): `ride-search.ts:72`.
   - #25 (motorista pelo e-mail): `ride-offer.service.ts:19`.
   - O cartão (`ride-offer-card.ts:4`) continua só com "(o e-mail, até a #25)", sem a marca `TODO #25`. Repito a sugestão da r1, mas isso não bloqueia.
   - O despacho informa que as Issues #25, #35 e #36 estão abertas.
4. **Erro que não é falha de rede nos bairros** (ex.: 500). O `avisarFalhaDeRede` relança esse erro (`ride-search.ts:45-49`), o que encerra o fluxo do `toSignal` dos bairros, e nem o "Tentar novamente" recupera a tela.
   - A spec põe isso fora de escopo: o CA8 trata "só a falha que o navegador reporta".
   - Se a equipe quiser tratar esse caso, é uma Issue de manutenção, não este PR.
5. **Escopo do PR:** há duas coisas que a spec não pede. Explique as duas no PR.
   - **Tarefa 1** (Shell como rota pai, ID18): veio do plano aprovado, não muda comportamento e está documentada. Os testes da US12 e da US01 só foram adaptados à casca: `app.spec.ts`, `login.spec.ts`, `ride-offer-form.spec.ts`.
   - **`specs/README.md`:** a linha da #3 também foi corrigida para "mesclada na develop pelo PR #38".
6. **Processo:** nenhuma tarefa passou de 2 rodadas.
   - Tarefas 1, 4, 7 e 10: r2, cada uma com `decisoes-r1`.
   - Demais tarefas: aprovadas na r1, sem apontamento.

## Documentação
- **prd.md:** ok. A US02 está `Live`, com os dois CAs marcados e o histórico 1.4.2, no mesmo costume da US01. A Tarefa 10 não muda nada aqui.
- **architecture.md:** ok.
  - Seção 4 cita o Shell; o ID18 descreve o Shell como rota pai e o App só com `<router-outlet />`.
  - A Seção 8 registra `munte.filtroBusca` com `{ direction, neighborhoodId }`, que bate com `filtro-busca.service.ts`.
  - O histórico 1.4.0 está registrado.
  - A Tarefa 10 não mudou entidade, estado persistido nem contrato.
- **specs/README.md:** ok. A #4 aparece como "implementada; 10 tarefas concluídas; aguarda auditor final e PR para a `develop`" (commit `d6b8d41`). Depois do merge, atualize para "mesclada na develop pelo PR #<n>".

## Matéria-prima para a seção "O que este PR faz e por quê"
- Nova tela `/caronas`: link "Buscar caronas" na barra e na gaveta, protegida pelo `authGuard`. O carona escolhe o sentido e o bairro, sem botão de confirmar, e vê os 3 pontos do bairro com cartões (e-mail do motorista, horário, vagas). Só entram ofertas "Disponível" com horário futuro.
- Quando o bairro não tem oferta, a tela mostra "Nenhuma carona encontrada" com "Ver a Volta/Ida" e "Limpar filtro". Tocar num cartão abre os detalhes da US01.
- O último filtro fica no `localStorage` deste navegador (`munte.filtroBusca`). "Limpar filtro" e um bairro que não existe mais apagam essa lembrança.
- Caminhos tristes:
  - Com o servidor fora do ar aparecem o aviso e "Tentar novamente", sem perder o filtro. Isso usa o operador novo `converterFalhaDeRede`.
  - "Carregando caronas…" aparece em toda espera: pelas ofertas, pelos bairros na abertura e pelos bairros depois de "Tentar novamente". A espera pelos bairros entrou na Tarefa 10, a partir da auditoria r1.
- A casca (Header, `<main>`, Footer) virou o componente `Shell`, rota pai das telas (ID18). O App ficou só com o `<router-outlet />`.

## Arquivos relevantes
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.html
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-search\ride-search.spec.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\passenger\ride-offer-card\ride-offer-card.ts
- C:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\spec.md
- C:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\reviews\auditoria-final-r1.md
- C:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\reviews\tarefa-10-decisoes-r1.md
- C:\Users\Gabriel\Desktop\munte_app\specs\4-us02-busca-e-filtros\reviews\tarefa-08-conformidade-r1.md
