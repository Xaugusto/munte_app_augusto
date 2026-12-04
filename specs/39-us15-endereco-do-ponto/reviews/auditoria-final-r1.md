# Auditoria Final: Issue #39 (US15, endereço do ponto de encontro)

**Veredito:** NÃO PRONTO

Todos os cinco critérios da spec estão cumpridos e testados. O GET ao ViaCEP é real e está no caminho da tela. O que impede o PR é uma única inconsistência de documentação no PRD, que se corrige em uma linha.

Testes: rodei a suíte inteira no PowerShell com `C:` maiúsculo. Passaram 18 arquivos e 133 testes. `npm run lint` terminou sem erro e sem aviso. A árvore de trabalho está limpa.

## Critérios de aceite da spec
| # | Critério | Situação | Evidência (arquivo:linha / teste) |
| --- | --- | --- | --- |
| CA1 | Ponto com CEP mostra rua, bairro e cidade/UF, vindos do ViaCEP, na linha "Endereço" logo abaixo de "Ponto", no formato "Rua X — Bairro, Cidade/UF" | Cumprido | O GET é `endereco.service.ts:18` (`${VIACEP_URL}/${cep}/json/`), com `VIACEP_URL` em `api.config.ts:5`. O template está em `ride-offer-detail.html:21-32`. Testes: `endereco.service.spec.ts:23` (URL exata e método GET via `HttpTestingController`) e `ride-offer-detail.spec.ts:85` (texto exato e posição logo abaixo de "Ponto"). |
| CA2 | ViaCEP fora do ar mostra "Endereço indisponível." e o restante continua visível | Cumprido | `catchError` dentro do `switchMap` em `ride-offer-detail.ts:60`. O service deixa o erro seguir (`endereco.service.spec.ts:61`). A tela continua inteira (`ride-offer-detail.spec.ts:101`: Sentido, Ponto, Horário, Vagas e Observações). |
| CA3 | `{ "erro": "true" }` mostra "Endereço indisponível." | Cumprido | `endereco.service.ts:20` (`'erro' in resposta` vira null) e `ride-offer-detail.ts:58`. Testes: `endereco.service.spec.ts:53` e `ride-offer-detail.spec.ts:115`. |
| CA4 | Com o ViaCEP pendente, aparece "Carregando endereço…" e o restante já está na tela | Cumprido | `startWith` em `ride-offer-detail.ts:61`, colocado depois do `catchError`. Testes: `ride-offer-detail.spec.ts:126` (pendente, com `Subject`) e `:140` (a resposta chega e o texto é trocado). |
| CA5 | Ponto sem CEP não mostra a linha e não consulta o ViaCEP | Cumprido | `ride-offer-detail.ts:52-55` (estado `sem-cep`, sem chamada) e `ride-offer-detail.html:22`. Teste: `ride-offer-detail.spec.ts:156`, que verifica `buscarPorCep` não chamado. |

**Fora de escopo:** foi respeitado. Não há mapa nem GPS, os cartões da busca não mudaram, não há edição de CEP, cache ou timeout.

**Abandono no meio:** está coberto. Rede caída e CEP errado mostram o aviso de indisponível. Rede lenta mostra "carregando". Ao sair da tela, o `toSignal` desfaz a inscrição, porque é criado no contexto de injeção do componente (`ride-offer-detail.ts:38`).

**ID20 (Entrega 2):** a requisição é real e está no caminho da tela. O trajeto é o seguinte:
- o `db.json` dá um `cep` a cada ponto (`apps/api/db.json:9-17`);
- o `buscarPorId` traz esse campo pelo `_expand: ['neighborhood', 'pickupPoint']` (`ride-offer.service.ts:42`);
- o componente lê `oferta.pickupPoint.cep` e chama `EnderecoService.buscarPorCep`;
- esse método faz o `HttpClient.get` para `https://viacep.com.br/ws/<cep>/json/`. O `HttpClient` é o da aplicação (`app.config.ts:11`), sem interceptor nem CSP no caminho.

Nenhum mock entra fora dos testes.

**Dívida declarada:**
- `// TODO #35`: em `apps/web/src/app/core/models/neighborhood.ts:6`, nos CEPs de exemplo.
- `// TODO #25`: o `// TODO #25` que já existia em `api.config.ts:1` cobre a premissa de os dados ficarem no json-server. O `db.json` não aceita comentário.
- As duas Issues estão abertas, segundo a sua conferência.

**Pareceres:** há oito, os de r1 das Tarefas 1 a 4, todos APROVADO e sem apontamento bloqueante. Por isso não falta nenhum `tarefa-NN-decisoes-r1.md`, o que segue a convenção das specs #3 e #8. Nenhuma tarefa chegou a r2.

**Spec:** `d6f8950` é o commit do usuário e muda só a linha `status`.

## Pendências que bloqueiam o PR
1. **A tabela de Regras de Negócio do PRD não liga a US15 às regras que a própria história cita.**
   - **Evidência:** `docs/prd.md:224` diz que a US15 tem "Regras relacionadas: RN01, RN02". Mas a coluna "Stories" da tabela da Seção 5 não muda: `docs/prd.md:230` (RN01) continua com "US01, US02", e `docs/prd.md:231` (RN02) continua só com "US02".
   - **Precedente:** a entrada 1.4.0 do histórico do PRD (`docs/prd.md:282`) atualizou essa tabela quando a US14 passou a citar RN03 e RN15 ("RN03 passa a US01 e US14; RN15 passa à US14"). Sem isso, o índice inverso RN para história fica falso para a US15.
   - **Critério ferido:** a verificação de documentação do auditor ("documentação que mente é pior que documentação ausente") e a regra de que o `docs/prd.md` é a fonte da verdade (utf-rules §3).
   - **Correção:** acrescentar US15 nas linhas RN01 e RN02 e citar isso na entrada 1.5.0 ou 1.5.1 do histórico.
   - **Fica para outra Issue:** a RN02 também não cita a US01, que a menciona em `prd.md:70`. Isso já está na `develop` e não é desta branch.

## Documentação
- **prd.md:** a US15 está em `Live` (`prd.md:215`), os dois critérios estão marcados (`:221-222`) com o mesmo texto e a mesma ordem do CA1 e do CA2 da spec, e o histórico tem 1.5.0 e 1.5.1. Falta só a tabela de RN (pendência 1).
- **architecture.md:** está correto e descreve o que o código faz:
  - fonte ViaCEP na Seção 2;
  - `EnderecoService` e `VIACEP_URL` na Seção 4;
  - `PickupPoint.cep?` e `Endereco` no glossário e no ER;
  - ID20 reescrito de acordo com o código real (startWith e catchError dentro do switchMap);
  - CEPs de exemplo na Seção 8.

  O histórico pula de 1.3.0 para 1.5.0. A 1.4.0 deve ser da US02, e esse conflito no fim do histórico você já previu. Só vale garantir que a numeração fique em sequência na hora do merge.
- **specs/README.md:** `#39 | implementada | 4 tarefas concluídas; aguarda auditor final e PR` está correto para o estado atual.

## Ressalvas que não bloqueiam
- **CEPs do db.json:** não consegui confirmar que os nove CEPs (`apps/api/db.json:9-17`) existem de fato no ViaCEP, porque meu Bash é restrito a diff e testes. Os revisores das tarefas também não conferiram. A spec diz que foram conferidos. Antes de demonstrar o ID20, vale abrir uma oferta de cada bairro no app real. Um CEP inexistente não quebra a tela (cai no CA3), mas na apresentação mostraria "Endereço indisponível." em vez do endereço.
- **Sugestões que ficaram:** os revisores sugeriram, sem bloquear, uma fixture `PONTO_SEM_CEP` explícita no teste do CA5 (hoje ele depende de a `oferta()` padrão não ter `cep`, em `ride-offer-detail.spec.ts:29`) e um teste para `cep: ''`. Nenhuma das duas fere a spec.

## Matéria-prima para a seção "O que este PR faz e por quê"
- Cada ponto de encontro de exemplo do json-server ganhou um campo `cep` opcional (8 dígitos). Com ele, a tela de detalhes da oferta descobre a rua do ponto sem que o motorista precise informar.
- Novo `EnderecoService.buscarPorCep`, que faz um GET à API pública do ViaCEP (cumpre o ID20). Ele guarda só logradouro, bairro, localidade e UF e transforma o `{ "erro": "true" }` em null.
- A tela de detalhes ganhou a linha "Endereço" logo abaixo de "Ponto", com quatro estados: carregando, endereço, indisponível (falha ou CEP desconhecido) e oculta (ponto sem CEP). A consulta corre à parte da oferta, então uma falha do ViaCEP nunca esconde a oferta.
- O `catchError` e o `startWith` ficam dentro do `switchMap` para que o signal não termine em erro. Ponto sem CEP nem chega a consultar o ViaCEP.
- PRD (US15 nova e `Live`), arquitetura (glossário, ER, Seções 2, 4 e 8, ID20) e índice de specs atualizados no fechamento.

Arquivos relevantes:
- C:\Users\Gabriel\Desktop\munte_app\docs\prd.md (linhas 215-224 e 230-231)
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\endereco.service.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.html
- C:\Users\Gabriel\Desktop\munte_app\apps\api\db.json
