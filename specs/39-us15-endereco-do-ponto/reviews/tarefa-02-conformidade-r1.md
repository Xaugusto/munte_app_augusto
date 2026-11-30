# Parecer de Conformidade — Tarefa 2 (rodada 1)

**Veredito:** APROVADO

A Tarefa 2 atende o CA2 e o CA3. Não há apontamentos bloqueantes. Os 130 testes de 18 arquivos passaram (`npm test` no PowerShell, com C: maiúsculo).

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA2: o ViaCEP não responde e aparece "Endereço indisponível." no lugar do endereço | atendido | `ride-offer-detail.ts:50` (o `catchError` transforma a falha no estado `indisponivel`), `ride-offer-detail.html:30-32`, teste em `ride-offer-detail.spec.ts:97-109` |
| CA2: o restante dos detalhes continua visível | atendido | `ride-offer-detail.spec.ts:104-108` confere Sentido, Ponto, Horário, Vagas e Observações com o service falhando |
| CA2, decisão da equipe: qualquer falha (servidor fora do ar ou erro HTTP) dá o mesmo aviso | atendido | O service deixa o erro passar sem tratar (`endereco.service.ts:18-30`). O teste do 503 está em `endereco.service.spec.ts:61-69`. A tela trata qualquer erro do mesmo jeito (`ride-offer-detail.ts:50`). |
| CA2, decisão da equipe: a falha nunca esconde nem bloqueia a oferta | atendido | O `catchError` fica dentro do fluxo interno do `switchMap`, em `ride-offer-detail.ts:45-52`, e o signal `oferta` é separado (`ride-offer-detail.ts:28-30`) |
| CA3: o ViaCEP responde `{ "erro": "true" }` e aparece "Endereço indisponível." | atendido | `endereco.service.ts:21-22` devolve `null`, com teste em `endereco.service.spec.ts:53-59`. `ride-offer-detail.ts:47-49` transforma `null` em `indisponivel`, com teste em `ride-offer-detail.spec.ts:111-120` |
| Abandono, "ViaCEP fora do ar ou a rede caiu" | atendido | É o mesmo caminho do CA2 |
| Abandono, "o CEP cadastrado está errado" | atendido | É o mesmo caminho do CA3 |
| CA4 (carregando) | fora desta tarefa | Tarefa 3 |
| CA5 (sem CEP); a chamada `buscarPorCep(cep ?? '')` continua de propósito | fora desta tarefa | Tarefa 4, `ride-offer-detail.ts:46` |

## Verificações sem achado
- **Escopo:** o diff só acrescenta o estado `indisponivel`, o tratamento de `{ erro }` no service e os testes correspondentes. Não há comportamento que a spec não pediu. A mudança de `endereco` para `consulta` no template (`ride-offer-detail.html:21-28`) só troca o nome, e o teste do CA1 continua passando.
- **Força dos testes:**
  - O teste do CA2 na tela usa um service mockado com `throwError`. Isso é legítimo: o que está sob teste é o `catchError` do componente, e o teste do service (503) prova que a falha real chega ao componente como erro. As duas partes da cadeia estão cobertas.
  - O teste do CA3 tem o mesmo desenho: o service com `{ erro: 'true' }` devolve `null`, e a tela com `null` mostra o aviso.
- **Arquivos tocados:** batem com os "Arquivos previstos" da Tarefa 2 no plan.md.
- **Glossário:** o `docs/architecture.md` ainda não traz `Endereco`, `EnderecoService` nem `cep`. O plan.md já marca isso para a atualização de documentação no fechamento, então não conta como falha desta tarefa.
- **Interceptors:** o app não tem nenhum interceptor registrado, então nada intercepta a falha do ViaCEP antes do componente.

Não consegui confirmar a fase RED ("Falha antes porque a falha não é tratada"). O diff mostra só o estado final, e o histórico do ciclo TDD fica fora do meu alcance.

## Apontamentos bloqueantes
Nenhum.
