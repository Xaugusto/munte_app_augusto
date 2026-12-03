# Parecer de Conformidade — Tarefa 10

**Veredito:** APROVADO

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA10 (excluir): com falha, aparece "Não foi possível excluir a oferta. Verifique sua conexão e tente novamente." | atendido | ride-offer-detail.html (bloco `@if (falhaAoExcluir())`, `role="alert"`); ride-offer-detail.ts `error:` do `excluir()` |
| CA10 (excluir): a oferta continua nos detalhes | atendido | spec.ts, `it.each` de CA10: URL continua `/ofertas/7`, "Sentido" = "Ida", "Vagas" = "3" |
| CA10 (excluir): posso tocar em "Excluir" de novo | atendido | spec.ts, CA10: botão "Excluir" existe e `disabled === false`; o teste "depois da falha, tocar de novo..." prova que o confirm aparece outra vez e `apagar` é chamado 2 vezes (decisões A e C) |
| Abandono: "A oferta é excluída (ou o horário passa) com a tela aberta... a pessoa vê a mensagem de falha do CA10" | atendido | ride-offer-detail.ts: `OfertaNaoAlteradaError` também liga a mensagem; coberto pelo `it.each` |
| Abandono: "A rede cai ... ao excluir: o app avisa ... e permite tentar de novo" | atendido | `FalhaDeRedeError` no `it.each` |
| CA12: com o pedido pendente, o botão fica desligado com "Excluindo…" | atendido | html: `[disabled]="excluindo()"` e o rótulo `excluindo() ? 'Excluindo…' : 'Excluir'`; spec.ts, CA12: com `Subject` pendente, "Excluir" some, "Excluindo…" fica `disabled === true` |
| CA12: um segundo toque não envia de novo | atendido | ts: guarda `if (this.excluindo()) return;` antes do confirm (decisão B); spec.ts, CA12: depois do segundo clique, `apagar` 1x e `confirm` 1x |
| Decisão E: no sucesso, `excluindo` não volta a false | atendido | ts: `next` só navega |
| Decisão F: a mensagem some quando um novo pedido começa e continua se o confirm é recusado | atendido | ts: `falhaAoExcluir.set(false)` só depois do confirm aceito; spec.ts: os dois testes finais provam os dois lados |
| Decisão D: "Editar" não muda | atendido | o diff não mexe em "Editar" |
| Outros erros seguem para o ErrorHandler | atendido | ts: ramo `handleError`; o teste anterior (tarefa 9) continua verde, e o `it.each` confere que `handleError` não é chamado para os dois erros tratados |

Testes: `npm test` (PowerShell, `C:` maiúsculo): 29 arquivos, 302 testes, todos passando.

## Apontamentos

Nenhum apontamento. Fica uma observação, que não é apontamento: no teste do CA12, o segundo `click()` cai num botão `disabled`, e o jsdom não dispara o evento nesse caso. Por isso o teste prova o critério ("um segundo toque não envia de novo") pelo `[disabled]`, mas não chega a exercitar sozinha a guarda `if (this.excluindo()) return;` do `excluir()`. O critério da spec está provado. A guarda é a redundância que o usuário escolheu na decisão B, e cabe ao usuário decidir se quer um teste próprio para ela.

Arquivos revisados:
- C:/Users/Gabriel/Desktop/munte_app/apps/web/src/app/features/driver/ride-offer-detail/ride-offer-detail.ts
- C:/Users/Gabriel/Desktop/munte_app/apps/web/src/app/features/driver/ride-offer-detail/ride-offer-detail.html
- C:/Users/Gabriel/Desktop/munte_app/apps/web/src/app/features/driver/ride-offer-detail/ride-offer-detail.spec.ts
