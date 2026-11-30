# Parecer de Conformidade — Tarefa 3

**Veredito:** APROVADO

## Critérios verificados
| Critério (da spec) | Situação | Onde |
| --- | --- | --- |
| CA4: com a consulta ao ViaCEP pendente e a oferta já carregada, a linha do endereço mostra "Carregando endereço…" | atendido | `apps/web/src/app/features/driver/ride-offer-detail/ride-offer-detail.ts:55` (`startWith({ estado: 'carregando' })`); `ride-offer-detail.html:26-28` |
| CA4: o restante dos detalhes já aparece durante a espera | atendido | `ride-offer-detail.ts:31-42` (a oferta e o endereço são signals separados); provado em `ride-offer-detail.spec.ts:126-138` |
| CA4 / "A rede está lenta" (abandono): o aviso dá lugar ao endereço quando a resposta chega, e a linha não fica vazia | atendido | provado em `ride-offer-detail.spec.ts:140-154` |
| CA1, CA2, CA3 (Tarefas 1 e 2) continuam valendo | atendido (regressão) | `ride-offer-detail.spec.ts:85-124` passam |
| CA5 (sem CEP) | fora desta tarefa (Tarefa 4) | `ride-offer-detail.ts:50` (`cep ?? ''` fica até a Tarefa 4, como previsto) |

## Apontamentos

(nenhum)

## Notas de verificação
- **Diff:** `git diff 7262eb39ffd047824404825f5d7586369dec09e0`. Ele mexe só nos três arquivos previstos no plano: `ride-offer-detail.{ts,html,spec.ts}`. Não há escopo inflado. Além do CA4, só entrou o helper de teste `abrirNoHarness`, que serve ao segundo teste.
- **Testes:** rodei `npm test` no PowerShell com `C:` maiúsculo. Passaram 18 arquivos e 132 testes.
- **Os testes provam o critério:**
  - Os dois testes usam um `Subject` de verdade, que fica pendente sem emitir.
  - O primeiro confere o texto exato "Carregando endereço…" (com o caractere `…`, igual à spec) e também Sentido, Ponto, Horário, Vagas e Observações.
  - O segundo confere a troca do aviso pelo endereço formatado depois de `next(ENDERECO)`.
  - Antes da mudança, com o `Subject` pendente, o signal `endereco` ficaria `undefined` e a linha "Endereço" nem apareceria. Então `valorDe` devolveria `undefined`, e o teste falharia como o plano previa ("a espera não tem estado próprio").
- **Glossário:** o glossário de `docs/architecture.md` (Seção 5) não cobre estados de tela. Nenhum termo do código diverge dele.
- **Ordem dos operadores:** o `startWith` vem depois do `catchError`. Assim, o estado inicial "carregando" sempre sai antes de o resultado chegar, seja sucesso, `null` ou erro. Isso mantém os CA2 e CA3, e os testes desses dois continuam passando.

Nenhum arquivo foi alterado. O shell serviu só para o `git diff` e para o `npm test`.
