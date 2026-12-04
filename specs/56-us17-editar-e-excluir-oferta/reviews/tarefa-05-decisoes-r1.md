# Decisões — Tarefa 5, rodada 1

| # | Apontamento (resumo) | Parecer | Decisão | Justificativa |
| --- | --- | --- | --- | --- |
| 1 | Validadores (required/min/max/maxLength) e mensagens da US01 copiados em `ride-offer-edit.ts` em vez de compartilhados com `ride-offer-form.ts`; se a US01 mudar, a edição fica com a regra antiga sem teste falhar (CA3) | código | aceito | — |

Consequência no escopo: a correção tira as regras e as mensagens do `ride-offer-form.ts` para um arquivo comum em `features/driver/`; o plano da Tarefa 5 passa a incluir esses arquivos.
