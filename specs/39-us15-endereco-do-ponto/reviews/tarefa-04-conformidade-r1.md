# Parecer de Conformidade — Tarefa 4

**Veredito:** APROVADO

Não há apontamentos bloqueantes. Nada foi alterado: usei o shell só para o `git diff` e o `npm test`.

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA5: ponto sem CEP, a linha "Endereço" não aparece | atendido | `apps/web/src/app/features/driver/ride-offer-detail/ride-offer-detail.html:21-22` (o `@if` exclui o estado `sem-cep`); teste em `ride-offer-detail.spec.ts:156-162` (`valorDe(raiz, 'Endereço')` é `undefined`) |
| CA5: ponto sem CEP, o ViaCEP não é consultado | atendido | `ride-offer-detail.ts:52-55` (sem `cep`, devolve `of({ estado: 'sem-cep' })` sem chamar `buscarPorCep`); teste em `ride-offer-detail.spec.ts:161` (`expect(buscarPorCep).not.toHaveBeenCalled()`) |
| CA1 (sem regressão): endereço "Rua — Bairro, Cidade/UF" logo abaixo de "Ponto", consulta pelo CEP | atendido | `ride-offer-detail.html:30-33`; `spec.ts:85-99` |
| CA2 (sem regressão): falha dá "Endereço indisponível." e os demais detalhes continuam na tela | atendido | `ride-offer-detail.ts:60`; `spec.ts:101-113` |
| CA3 (sem regressão): CEP que o ViaCEP não conhece (`null`) dá "Endereço indisponível." | atendido | `ride-offer-detail.ts:57-59`; `spec.ts:115-124` |
| CA4 (sem regressão): "Carregando endereço…" enquanto a consulta não responde, e depois troca pelo endereço | atendido | `ride-offer-detail.ts:61`, `ride-offer-detail.html:27-29`; `spec.ts:126-154` |

## Observações (nenhuma bloqueia)
- **O teste prova o CA5 e teria falhado antes da mudança.** O teste usa o ponto padrão da fixture, que não tem `cep` (`spec.ts:29`). Antes da mudança, o código chamava `buscarPorCep(oferta.pickupPoint.cep ?? '')`, e o mock devolvia `ENDERECO`. Assim, a chamada e a linha "Endereço" existiriam, e as duas asserções falhariam, como o plano previa. As asserções olham o DOM e a chamada ao serviço, não um detalhe interno.
- **Não há escopo inflado.** O diff mexe só nos três arquivos que o plano previa. O estado `sem-cep` é interno ao componente e só existe para esconder a linha.
- **Os termos batem com o glossário.** `PickupPoint.cep?`, `Endereco` e `EnderecoService.buscarPorCep` estão no `docs/architecture.md` (linhas 95, 96 e 204).
- **Os casos de abandono continuam cobertos.** A falha de rede e o CEP errado viram "indisponível". A rede lenta mostra "carregando". Ao sair da tela, o `toSignal` cancela a consulta pendente.

## Testes
Rodei `Set-Location 'C:\Users\Gabriel\Desktop\munte_app'; npm test` no PowerShell. Resultado: 18 arquivos e 133 testes passando, nenhum falhando.

## Apontamentos
(nenhum)
