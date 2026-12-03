# Parecer de Código — Tarefa 5 (rodada 2)

**Veredito:** APROVADO

Verificação:
- Diff lido inteiro com `git diff 107b780 -- apps`. São 7 arquivos: `app.routes.ts`, os três de `ride-offer-edit`, `regras-da-oferta.ts`, `regras-da-oferta.spec.ts` e `ride-offer-form.ts`.
- `npm test` e `npm run lint` rodaram pelo PowerShell com `C:` maiúsculo. Os testes passaram: 29 arquivos e 261 testes. Na rodada 1 eram 28 arquivos e 257 testes; a diferença é o `regras-da-oferta.spec.ts` novo. O lint terminou sem erro nem aviso.

## Apontamento 1 da rodada 1: resolvido
- As regras e as mensagens da US01 agora existem uma vez só, em `apps/web/src/app/features/driver/ride-offer-form/regras-da-oferta.ts`. Lá estão `validadoresDoHorario`, `validadoresDasVagas`, `validadoresDasObservacoes` e `mensagensDeErroDaOferta`.
- `ride-offer-form.ts` e `ride-offer-edit.ts` importam desse arquivo. Em `ride-offer-form.ts` não sobrou nenhuma regra nem mensagem própria.
- Procurei no `apps/web/src` por `Validators.max(4)`, `maxLength(200)`, `máximo 4 vagas` e `horarioFuturo`. No código de produção, essas regras só aparecem em `regras-da-oferta.ts` e no próprio `horario-futuro.validator.ts`. O que sobra está nos specs, que conferem o que aparece na tela, e isso está certo.
- O prejuízo apontado na rodada 1 deixou de existir. Se a regra mudar em `regras-da-oferta.ts`, muda nas duas telas ao mesmo tempo. E os specs das duas telas falham juntos, porque cada um continua conferindo números e textos na tela.
- O arquivo novo fica em `features/driver/ride-offer-form/`, como diz a emenda do plano (commit 107b780). A edição o importa da mesma feature `driver`, o que a regra de dependência da Seção 4 do `architecture.md` permite.

Não encontrei problema novo que reprove. O padrão continua igual ao da rodada 1:
- componentes standalone, `input.required` com `withComponentInputBinding`;
- rota com `loadComponent`, `authGuard` e resolver;
- `@if` e `@for` com `track`;
- ID24 com `[disabled]="form.invalid"`; o `enviando()` fica para a Tarefa 7;
- a tela não fala com o servidor;
- nenhum segredo ou URL no código.

O `regras-da-oferta.spec.ts` testa o que as regras fazem: os erros que cada valor produz e o conteúdo do dicionário de mensagens. Não depende de detalhe interno.

## Sugestões (não bloqueiam)
- **Os arrays de validadores agora são compartilhados, e o Angular pode alterar um array compartilhado.** Arquivo: `regras-da-oferta.ts:6-14`.
  - O `FormControl` guarda a referência do array que recebe, sem copiar. Em `node_modules/@angular/forms/fesm2022/forms.mjs:477-493`, o `addValidators` usa `makeValidatorsArray`, que devolve o mesmo array, e faz `push` nele.
  - Consequência: se alguma tela chamar `control.addValidators(...)` num desses controles, o validador novo entra no array do módulo. Passaria a valer em todos os formulários de publicação e edição criados depois, nas duas telas.
  - Hoje nenhum código chama `addValidators`, `setValidators` ou `removeValidators` (procurei no `apps/web/src`), então isso não acontece. Por isso fica como sugestão.
  - Proteção barata: transformar as constantes em funções que devolvem um array novo, ou espalhar o array na hora de usar (`[...validadoresDasVagas]`).
- As sugestões da rodada 1 que não foram promovidas continuam valendo, sem mudança: `ngOnInit` só preenche o formulário uma vez, "Ida"/"Volta" aparece em dois templates, o teste de "Volta" não chama `whenStable`, e "Salvar" é submit sem `(ngSubmit)` (a gravação é da Tarefa 6).

## Observações fora do escopo deste diff
- Continuam as mesmas da rodada 1, já registradas em `tarefa-01-codigo-r1.md` e `tarefa-02-codigo-r1.md`: as classes do botão principal estão repetidas nos templates, e a fixture `RideOfferDetalhada` está copiada nos specs. São candidatas a Issue de manutenção.

Arquivos relevantes:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-form\regras-da-oferta.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-form\regras-da-oferta.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-form\ride-offer-form.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.routes.ts

Este parecer ainda precisa ser gravado sem edição pelo fluxo em `specs/56-us17-editar-e-excluir-oferta/reviews/tarefa-05-codigo-r2.md`. Como revisor, não escrevo arquivos.
