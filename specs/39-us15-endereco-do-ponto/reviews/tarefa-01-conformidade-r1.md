# Parecer de Conformidade — Tarefa 1 (rodada 1)

**Veredito:** APROVADO

A Tarefa 1 atende ao CA1. Não encontrei nenhum apontamento bloqueante. Os testes passam: 18 arquivos e 126 testes, rodados no PowerShell com `C:` maiúsculo.

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA1: se o ponto tem CEP, a tela mostra o endereço (rua, bairro, cidade/UF) | atendido | `apps/web/src/app/features/driver/ride-offer-detail/ride-offer-detail.html:21-33` |
| CA1: o endereço vem de um GET a `https://viacep.com.br/ws/<cep>/json/` | atendido | `apps/web/src/app/core/services/endereco.service.ts:12-18`, `apps/web/src/app/core/config/api.config.ts:5` |
| CA1: o service devolve logradouro, bairro, localidade e uf | atendido | `apps/web/src/app/core/services/endereco.service.ts:16`. O teste está em `apps/web/src/app/core/services/endereco.service.spec.ts:23-51` (`expectOne` na URL exata, método GET, resposta com todos os campos do ViaCEP reduzida aos 4 que a tela usa) |
| CA1: o formato é "Rua Marechal Deodoro — Centro, Curitiba/PR" | atendido | `ride-offer-detail.html:27-28`. O teste está em `ride-offer-detail.spec.ts:91` (igualdade exata do texto, com o travessão) |
| CA1: a linha "Endereço" fica logo abaixo de "Ponto" | atendido | `ride-offer-detail.html:17-23`. O teste está em `ride-offer-detail.spec.ts:92-98` (confere o `nextElementSibling` da linha "Ponto") |
| CA1: a consulta usa o CEP do ponto, só com dígitos | atendido | `ride-offer-detail.ts:43-47`. O teste está em `ride-offer-detail.spec.ts:90` (`toHaveBeenCalledWith('80010010')`). O formato do campo está em `apps/web/src/app/core/models/neighborhood.ts:6-8` |
| Plano: os pontos de exemplo têm CEP no json-server (premissas #25 e #35) | atendido | `apps/api/db.json:9-17` |
| Plano: modelo `Endereco` e `VIACEP_URL` | atendido | `apps/web/src/app/core/models/endereco.ts:2-7`, `api.config.ts:5` |
| CA2, CA3, CA4, CA5 | fora desta tarefa (Tarefas 2, 3 e 4) | — |

Sobre a força dos testes: o teste da tela simula o `EnderecoService`, mas isso não é um mock que testa a si mesmo. O teste do service prova a parte HTTP por conta própria, com `HttpTestingController`. O teste da tela prova a chamada com o CEP certo, o formato e a posição da linha. As duas metades juntas cobrem o CA1.

Escopo: nada no diff vai além do CA1 e do que o plano previu. Todos os arquivos alterados estão entre os "Arquivos previstos".

Glossário: o `docs/architecture.md:94` ainda lista `PickupPoint` sem `cep?`. O próprio plano marca essa atualização para o fechamento ("Documentação a atualizar no fechamento"), então não é falha desta tarefa.

## Apontamentos
(nenhum)

## Observações não bloqueantes, para as próximas tarefas
1. Hoje a tela chama `buscarPorCep(oferta.pickupPoint.cep ?? '')` mesmo quando o ponto não tem CEP (`ride-offer-detail.ts:45`). Nos testes antigos da US01, o ponto não tem `cep` e o mock responde mesmo assim, então a linha "Endereço" aparece nesses testes. Isso é o CA5 (Tarefa 4). Lá, o teste precisa provar que `buscarPorCep` não é chamado.
2. Ainda não há `catchError` (`ride-offer-detail.ts:34-39`). Se o ViaCEP falhar, o `toSignal` repassa o erro quando o signal é lido, e isso pode derrubar a tela inteira, não só a linha do endereço. Isso é o CA2 (Tarefa 2), que exige que "o restante dos detalhes continua visível". O teste dessa tarefa deve conferir isso.
3. Não pude conferir no ViaCEP os outros 8 CEPs de exemplo (`apps/api/db.json:10-17`), porque meu acesso ao shell se limita a diff e testes. Pela spec ("Assume que"), eles já foram conferidos. Se algum não existir, a tela cai no CA3 (Tarefa 2).

Não gravei este parecer em arquivo. Ele ainda precisa ser salvo em `C:\Users\Gabriel\Desktop\munte_app\specs\39-us15-endereco-do-ponto\reviews\tarefa-01-conformidade-r1.md`.

Arquivos revisados:
- `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\endereco.service.ts`
- `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\endereco.service.spec.ts`
- `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.ts`
- `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.html`
- `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.spec.ts`
- `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\models\endereco.ts`
- `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\models\neighborhood.ts`
- `C:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\config\api.config.ts`
- `C:\Users\Gabriel\Desktop\munte_app\apps\api\db.json`
