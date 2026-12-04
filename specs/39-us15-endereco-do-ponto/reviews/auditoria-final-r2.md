# Auditoria Final: Issue #39 (US15, endereço do ponto de encontro), rodada 2

**Veredito:** PRONTO PARA PR

A pendência 1 da r1 foi resolvida, e a soma do que a branch faz entrega a história. Rodei a suíte inteira no PowerShell com `C:` maiúsculo: 18 arquivos e 133 testes passaram. `npm run lint` terminou com exit 0, sem erro e sem aviso. A árvore de trabalho está limpa. Não alterei nenhum arquivo. Não gravei este parecer em disco, então o arquivo `reviews/auditoria-final-r2.md` precisa ser criado pelo fluxo.

## Pendência 1 da r1: resolvida
- O commit `09f11ff` mexe só em `docs/prd.md` e no `auditoria-final-r1.md`.
- `docs/prd.md:230`: a RN01 agora cita "US01, US02, US15".
- `docs/prd.md:231`: a RN02 agora cita "US02, US15".
- `docs/prd.md:285`: a entrada 1.5.1 do histórico registra "RN01 e RN02 passam a citar a US15".
- Isso bate com "Regras relacionadas: RN01, RN02" da US15 em `docs/prd.md:224`.

## Critérios de aceite da spec
| # | Critério | Situação | Evidência (arquivo:linha / teste) |
| --- | --- | --- | --- |
| CA1 | Ponto com CEP mostra "Rua — Bairro, Cidade/UF" vindo do ViaCEP, logo abaixo de "Ponto" | Cumprido | O GET é `apps/web/src/app/core/services/endereco.service.ts:18`, com `VIACEP_URL` em `apps/web/src/app/core/config/api.config.ts:5`. O template está em `ride-offer-detail.html:21-40`. Testes: `endereco.service.spec.ts:23` (URL exata, método GET) e `ride-offer-detail.spec.ts:85` (texto exato e posição). |
| CA2 | ViaCEP fora do ar mostra "Endereço indisponível." e o restante continua visível | Cumprido | O `catchError` dentro do `switchMap` está em `ride-offer-detail.ts:60`. O service deixa o erro seguir (`endereco.service.spec.ts:61`). Tela: `ride-offer-detail.spec.ts:101`. |
| CA3 | `{ "erro": "true" }` mostra "Endereço indisponível." | Cumprido | `endereco.service.ts:20` transforma a resposta em null. Testes: `endereco.service.spec.ts:53` e `ride-offer-detail.spec.ts:115`. |
| CA4 | Com a consulta pendente, mostra "Carregando endereço…" e o restante já aparece | Cumprido | `startWith` em `ride-offer-detail.ts:61`. Testes: `ride-offer-detail.spec.ts:126` (pendente) e `:140` (a resposta chega e o texto é trocado). |
| CA5 | Ponto sem CEP não mostra a linha e não consulta o ViaCEP | Cumprido | O `if (!cep)` em `ride-offer-detail.ts:53` dá o estado `sem-cep` e o template o oculta em `ride-offer-detail.html:22`. Teste: `ride-offer-detail.spec.ts:156`, que verifica que `buscarPorCep` não foi chamado. |

- **Fora de escopo:** respeitado. Não há mapa nem GPS, os cartões da busca não mudaram, não há edição de CEP, nem cache, nem timeout.
- **Abandono no meio:** coberto. A consulta pendente é cancelada ao sair porque o `toSignal` é criado no contexto de injeção (`ride-offer-detail.ts:38`).
- **Dívida declarada:**
  - `// TODO #35` está em `apps/web/src/app/core/models/neighborhood.ts:6`.
  - `// TODO #25` já existia em `api.config.ts:1` e cobre a premissa do json-server. O `db.json` não aceita comentário.
  - As Issues #25 e #35 estão abertas, segundo a sua conferência.
- **CEPs:** a ressalva da r1 está fechada. Você conferiu os 9 CEPs de `apps/api/db.json:9-17` no ViaCEP real.
- **Spec:**
  - O commit `d6f8950` é do usuário e muda só a linha `status`.
  - Desde o rascunho, nenhuma outra linha da spec mudou.
- **Pareceres:** há oito, os de r1 das Tarefas 1 a 4, todos sem apontamento bloqueante. Por isso não há `tarefa-NN-decisoes-r1.md`, o que segue a convenção das specs #3 e #8. Nenhuma tarefa chegou a r2.
- **Escopo do PR:** nada fora da spec. O diff tem 23 arquivos: código da US15, `db.json`, docs, spec, plano e pareceres.

## Pendências que bloqueiam o PR
Nenhuma.

## Documentação
- **prd.md:** ok.
  - A US15 está em `Live` (`:215`).
  - Os dois critérios estão marcados, com o mesmo texto e a mesma ordem do CA1 e do CA2 da spec.
  - A tabela de RN está corrigida (`:230-231`) e o histórico tem 1.5.0 e 1.5.1 (`:284-285`).
- **architecture.md:** ok, descreve o que o código faz:
  - ViaCEP na Seção 2;
  - `EnderecoService` e `VIACEP_URL` na Seção 4;
  - `PickupPoint.cep?` e `Endereco` no glossário e no ER;
  - ID20 alinhado ao código;
  - CEPs de exemplo na Seção 8.

  O histórico pula de 1.3.0 para 1.5.0, porque a 1.4.0 é da US02. Esse conflito no merge era esperado.
- **specs/README.md:** ok. A linha da #39 diz "implementada; 4 tarefas concluídas; aguarda auditor final e PR".

## Ressalvas que não bloqueiam
- O cabeçalho do PRD (`docs/prd.md:4`, "Versão: 1.3.0", data 2026-11-20) e o da arquitetura ("Versão: 1.1.1") já estavam desatualizados na `develop` antes desta branch. Não é desta Issue. Se quiser corrigir, pode ser numa task de manutenção.
- Os CEPs de exemplo do bairro "Jardim América" caem em Novo Mundo e Mossunguê. É coerente com a premissa de "CEPs de exemplo" (#35), mas convém dizer isso na demonstração.
- Continuam valendo as sugestões da r1: uma fixture `PONTO_SEM_CEP` explícita no teste do CA5 e um teste para `cep: ''`. Nenhuma fere a spec.

## Matéria-prima para a seção "O que este PR faz e por quê"
- Cada ponto de encontro de exemplo do json-server ganhou um `cep` opcional, com 8 dígitos e sem hífen. Os nove são CEPs reais de Curitiba conferidos no ViaCEP. Com isso a tela descobre a rua do ponto sem que o motorista precise informar.
- Novo `EnderecoService.buscarPorCep`: um GET à API pública do ViaCEP (ID20). Ele guarda só logradouro, bairro, localidade e UF, e transforma `{ "erro": "true" }` em null.
- A tela de detalhes ganhou a linha "Endereço" logo abaixo de "Ponto". Ela tem quatro estados: carregando, endereço, indisponível (falha ou CEP desconhecido) e oculta (ponto sem CEP).
- O `catchError` e o `startWith` ficam dentro do `switchMap`. Assim, uma falha do ViaCEP vira estado sem derrubar o signal nem esconder a oferta, e ponto sem CEP nem chega a consultar.
- O PRD ganhou a US15 em `Live` e as RN01/RN02 passaram a citá-la. A arquitetura e o índice de specs foram atualizados no fechamento.

Arquivos relevantes:
- C:\Users\Gabriel\Desktop\munte_app\docs\prd.md (linhas 215-224, 230-231, 284-285)
- C:\Users\Gabriel\Desktop\munte_app\docs\architecture.md
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\endereco.service.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.html
- C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.spec.ts
- C:\Users\Gabriel\Desktop\munte_app\apps\api\db.json
- C:\Users\Gabriel\Desktop\munte_app\specs\README.md
