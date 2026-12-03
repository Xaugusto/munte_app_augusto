# Parecer de Conformidade — Tarefa 7

**Veredito:** APROVADO

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA10 (salvar): ao falhar, aparece "Não foi possível salvar a oferta. Verifique sua conexão e tente novamente." | atendido | ride-offer-edit.html:87-91; ride-offer-edit.ts:94-98; spec.ts, describe "falha ao salvar (CA10)" (testa os dois erros, `FalhaDeRedeError` e `OfertaNaoAlteradaError`) |
| CA10 (salvar): os campos mantêm o que foi digitado | atendido | spec.ts, "o que foi digitado continua nos campos": os três campos são alterados antes da falha e conferidos depois |
| CA10 (salvar): o botão vira "Tentar novamente" e dá para tentar de novo | atendido | ride-offer-edit.ts:58-61; spec.ts confere o rótulo, o botão ligado e o reenvio com os mesmos valores até chegar a `/ofertas/7?atualizada=1` |
| Abandono no meio: oferta excluída ou horário passado com a tela aberta mostra a mensagem do CA10 | atendido | ride-offer-edit.ts:96 (`OfertaNaoAlteradaError`); spec.ts, `describe.each` |
| Abandono no meio: rede cai ao salvar | atendido | ride-offer-edit.ts:96 (`FalhaDeRedeError`) |
| CA11: com o envio em andamento, o botão fica desligado com "Salvando…" | atendido | ride-offer-edit.html:95,102; ride-offer-edit.ts:59,81; spec.ts, "com o envio pendente, o botão fica desligado…" |
| CA11: um segundo toque não envia de novo | atendido | ride-offer-edit.ts:75; spec.ts testa o segundo clique e o submit pelo formulário (Enter) com `atualizar` chamado 1 vez |
| Decisão do usuário: outro erro (ex.: 500) não mostra a mensagem, `enviando` volta a false e o erro vai ao `ErrorHandler` | atendido | ride-offer-edit.ts:95,100; spec.ts, testes do 500 (sem alerta, `handleError` chamado com o erro, botão "Salvar" ligado) |
| Cancelar, descarte e canDeactivate (CA4) | fora desta tarefa (Tarefa 8) | nada disso entrou no diff |
| Excluir (CA5, CA10 excluir, CA12) | fora desta tarefa (Tarefas 9 e 10) | nada disso entrou no diff |
| Sessão expirada (401) | fora desta tarefa (é do interceptor da #47) | sem mudança |

Testes: rodei pelo PowerShell com `C:` maiúsculo. Passaram 29 arquivos e 281 testes, incluindo as novas suítes "RideOfferEdit: falha ao salvar (CA10)" e "RideOfferEdit: envio em andamento (CA11)".

Sobre o escopo: apagar o aviso ao reenviar e deixar `enviando` ligado depois do sucesso, enquanto a tela navega, não ampliam a história. Os dois servem ao "posso tentar novamente" do CA10 e ao "um segundo toque não envia de novo" do CA11.

## Apontamentos

Arquivos revisados:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.spec.ts
