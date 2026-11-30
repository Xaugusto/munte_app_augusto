# Decisões — Tarefa 4, rodada 1

| # | Apontamento (resumo) | Parecer | Decisão | Justificativa |
| --- | --- | --- | --- | --- |
| 1 | Os testes leem o texto do cartão pela estrutura interna do DOM (`ride-offer-card.spec.ts:39-43` e `ride-search.spec.ts:208-213` juntam `children` do `<button>`; `ride-search.spec.ts:204` usa `titulo.parentElement!`): quebram com uma mudança visual no cartão sem mudança de comportamento | código | aceito | |
| a | (sugestão promovida) O comentário do `@defer` em `ride-search.html:13` diz que o código do cartão "só é baixado quando há resultado"; sem gatilho o padrão é `on idle` e ele é baixado assim que um bairro é escolhido | código | aceito | |
| b | (sugestão promovida) O `@loading` do `@defer` usa "Carregando caronas…", o mesmo texto da espera pelo servidor da Tarefa 9 (CA9): um teste da Tarefa 9 pode passar pelo motivo errado | código | aceito | |
