# Parecer de Código — Tarefa 5

**Veredito:** APONTAMENTOS

Verificação: no PowerShell com `C:` maiúsculo, `npm test` passou (28 arquivos, 257 testes) e `npm run lint` terminou sem erro nem aviso. Diff lido inteiro: `git diff 6d5650e`, 4 arquivos.

## Apontamentos (bloqueiam)
1. **As regras e as mensagens da US01 estão copiadas, não compartilhadas.** Trechos: `apps/web/src/app/features/driver/ride-offer-edit/ride-offer-edit.ts:28-47` e `apps/web/src/app/features/driver/ride-offer-form/ride-offer-form.ts:37-45` e `:58-64`.
   Na edição, os validadores de `departureTime`, `seats` e `notes` são cópia literal dos do formulário de publicação: `required` com `horarioFuturo`, `required` com `min(1)` e `max(4)`, e `maxLength(200)`. O dicionário `mensagensDeErro` também é cópia literal. Só o `horarioFuturo` é importado.
   Regra violada: o revisor reprova duplicar uma regra que já existe no repositório. Além disso, o CA3 da spec exige justamente "as mesmas regras e mensagens da publicação".
   Prejuízo concreto: se a regra da US01 mudar (por exemplo, o limite de vagas ou o texto de uma mensagem) só em `ride-offer-form.ts`, a edição continua com a regra antiga. Nenhum teste avisa, porque cada spec fixa os próprios números e textos (`ride-offer-form.spec.ts:399-400` e `ride-offer-edit.spec.ts:203-211`). O CA3 deixa de valer sem nenhum teste falhar.
   Observação para a triagem: o `plan.md` (linha 26) descreve os validadores dentro da tela de edição. Pelo despacho, o implementador também não podia mexer em `ride-offer-form/`. Corrigir exige tirar as regras e as mensagens de lá para um lugar comum, como uma fábrica de controles ou constantes em `features/driver/` ao lado do `horario-futuro.validator.ts`. Isso toca um arquivo fora desta tarefa. Cabe ao usuário decidir se aceita e ajusta o escopo, ou se recusa com justificativa.

## Sugestões (não bloqueiam)
- **`ngOnInit` só preenche o formulário uma vez** (`ride-offer-edit.ts:50-57`). Com `withComponentInputBinding`, se a rota for reaproveitada para outro `:id` (indo de `/ofertas/7/editar` para `/ofertas/8/editar` sem sair da tela), o input `oferta` muda e o formulário continua com a oferta anterior. Hoje nenhuma tela faz essa navegação, então o prejuízo não acontece. Se acontecer, um `effect` sobre `oferta()` resolveria.
- **O texto "Ida"/"Volta" a partir de `direction` aparece em dois templates.** Está em `ride-offer-edit.html:12` e em `ride-offer-detail.html:11`, e uma variação existe em `ride-search.ts:206`. A Seção 7 do `architecture.md` (ID8) prevê pipes de tradução de enum em `shared/pipes/`. Com dois usos, ainda não justifica a abstração. Num terceiro, vale um pipe.
- **O teste de "Volta" não espera a navegação terminar como os outros** (`ride-offer-edit.spec.ts:153-160`). Ele não chama `await harness.fixture.whenStable()`, que o `abrirEdicao` chama. Hoje passa. Usar o mesmo caminho dos outros testes evita um teste frágil se o resolver ficar assíncrono de verdade.
- **"Salvar" é `type="submit"` sem `(ngSubmit)`.** O `FormGroupDirective` já impede o recarregamento da página, então hoje o clique não faz nada. Isso está dentro do limite combinado (gravar é da Tarefa 6), fica só o registro.
- **`paraHorarioLocal` (`ride-offer-edit.ts:9-16`) repete a montagem de data local** de `ride-offer-form.spec.ts:211-214`. Uma das cópias é código de teste, então não reprovo. Se outra tela de produção precisar converter ISO para `datetime-local`, vale juntar numa função pura.

Pontos que conferem com o `architecture.md`:
- componente standalone, sem `standalone: true`;
- `input.required` populado pelo `withComponentInputBinding` (ID16/ID17);
- rota com `loadComponent`, `authGuard` e `rideOfferResolver` (ID18/ID19), declarada antes de `ofertas/:id`;
- `@if`/`@for` com `track` (ID6/ID7);
- Reactive Forms com mensagem em `invalid && touched` e o botão `[disabled]="form.invalid"` (ID24 — o `enviando()` fica para a Tarefa 7, como combinado);
- a tela não fala com o servidor (Data Layer Rule);
- tokens do Tailwind sem valores soltos;
- nenhum segredo nem URL no código.

Os testes olham o que a pessoa vê (rótulo, `dt`/`dd`, `aria-describedby`, `disabled`), e não nomes internos do componente.

## Observações fora do escopo deste diff
- O pré-existente que reaparece aqui (as classes do botão principal repetidas, agora no sexto template, e a fixture `RideOfferDetalhada` copiada, agora no sexto spec) já está registrado nos pareceres das Tarefas 1 e 2 (`specs/56-us17-editar-e-excluir-oferta/reviews/tarefa-01-codigo-r1.md` e `tarefa-02-codigo-r1.md`). Continua candidato a Issue de manutenção.

Arquivos relevantes:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.html
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\ride-offer-edit.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.routes.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-form\ride-offer-form.ts (origem das regras copiadas)
