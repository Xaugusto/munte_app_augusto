# Parecer de Conformidade: Tarefa 5 (rodada 2)

**Veredito:** APROVADO

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA2, decisão da equipe: tela própria em `/ofertas/<id>/editar` | atendido | `apps/web/src/app/app.routes.ts` (rota `ofertas/:id/editar` declarada antes de `ofertas/:id`, com `authGuard` e `rideOfferResolver`). Não mudou desde a r1. |
| CA2: sentido, bairro e ponto só para leitura, sem troca | atendido | `ride-offer-edit.html:9-22` (`<dl>`, sem campo). O form de `ride-offer-edit.ts:403-407` tem só `departureTime`, `seats` e `notes`. Spec: "mostra sentido, bairro e ponto só como texto" e "Volta". |
| CA2: horário, vagas e observações preenchidos com a oferta | atendido | `ride-offer-edit.ts`, `ngOnInit` com `setValue` e `paraHorarioLocal`. A spec confere `2026-12-01T07:30`, `3` e `Espero 5 minutos`. |
| CA3: mesmas regras e mensagens da US01 | atendido, agora sem cópia | `ride-offer-form/regras-da-oferta.ts`: `validadoresDoHorario` = required + horarioFuturo, `validadoresDasVagas` = required + min(1) + max(4), `validadoresDasObservacoes` = maxLength(200), `mensagensDeErroDaOferta` com os 5 textos da US01. A publicação (`ride-offer-form.ts`) e a edição (`ride-offer-edit.ts`) importam daí. O `it.each` da edição tem 5 aceites e 7 recusas nos limites. |
| CA3, decisão da equipe (CA9 da US01): mensagem só ao sair do campo, "Salvar" desligado com campo inválido | atendido | `ride-offer-edit.html` (`invalid && touched`, `[disabled]="form.invalid"`). A spec confere que não há mensagem antes do blur, que depois dele aparece a mensagem exata e `aria-invalid`, e que o botão fica desligado nos dois momentos. |
| Sem sessão, a edição leva à tela Entrar | atendido | spec "sem sessão, abrir /ofertas/<id>/editar leva à tela Entrar" |
| CA2: gravar, "Oferta atualizada.", vagas disponíveis = total | fora desta tarefa (Tarefa 6) | — |
| CA4: Cancelar, descarte e canDeactivate | fora desta tarefa (Tarefa 8) | — |
| CA10 e CA11: falha, enviando, "Salvando…" | fora desta tarefa (Tarefa 7) | — |
| CA8 na rota de edição | reaproveita o resolver da Tarefa 2 | `app.routes.ts` (`resolve: { oferta: rideOfferResolver }`) |

## Conferência da correção (apontamento 1 aceito na r1)
- **A US01 não mudou de comportamento.** Em `ride-offer-form.ts` saíram os validadores e o mapa de mensagens escritos ali e entraram as constantes importadas. Comparei campo a campo com o código removido, e os validadores e os textos são os mesmos:
  - `departureTime`: `[required, horarioFuturo]`
  - `seats`: `[required, min(1), max(4)]`
  - `notes`: `maxLength(200)`
  - as mesmas 5 chaves e textos de mensagem

  O tipo de `mensagensDeErro` passou de `Record` para `Readonly<Record>`, o que não muda o comportamento. O `ride-offer-form.spec.ts` não foi alterado e continua passando, o que mostra que a US01 se mantém.
- **A edição não mudou de comportamento.** Na r1, `ride-offer-edit.ts` tinha os validadores e as mensagens copiados. Agora importa as mesmas constantes, e o `ride-offer-edit.spec.ts` é o da r1 e passa inteiro.
- **Nada além do pedido.** O diff tem só os arquivos previstos no plano emendado (commit 107b780). O único acréscimo é `regras-da-oferta.spec.ts`, o teste do próprio arquivo comum (4 testes de horário, vagas, observações e mensagens), que é coerente com o TDD do arquivo novo. Continuam sem existir `(ngSubmit)`, signals de envio, "Cancelar" e `canDeactivate`, o que respeita os limites das Tarefas 6, 7 e 8.
- **O arquivo comum ficou em `features/driver/ride-offer-form/`,** como diz o texto emendado da tarefa. A decisão da r1 dizia `features/driver/`, mas o plano, que é a versão posterior, é mais específico, então não há divergência relevante.

## Testes
Rodei no PowerShell com `C:` maiúsculo (`Set-Location 'C:\Users\Gabriel\Desktop\munte_app'; npm test`). Passaram 29 arquivos e 261 testes, todos verdes. Na r1 eram 28 arquivos e 257 testes, e a diferença é exatamente `regras-da-oferta.spec.ts` com seus 4 testes.

## Apontamentos

Arquivos relevantes:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-form\regras-da-oferta.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-form\regras-da-oferta.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-form\ride-offer-form.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.routes.ts
