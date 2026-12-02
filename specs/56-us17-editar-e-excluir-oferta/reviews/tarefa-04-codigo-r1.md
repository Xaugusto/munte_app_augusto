# Parecer de Código — Tarefa 4

**Veredito:** APROVADO

Eu li o diff inteiro (`git diff ca20f6b4…`). Ele mexe em 3 arquivos, todos na lista do plano:
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.html`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-detail\ride-offer-detail.spec.ts`

Rodei pelo PowerShell com `C:` maiúsculo: `npm test` passou nas 27 suítes (240 testes) e `npm run lint` terminou sem erros.

## Apontamentos (bloqueiam)
Nenhum.

Conferi contra o architecture.md:
- **Camadas (Seção 1, Data Layer Rule; Seção 2.1):** o componente não chama o servidor nem o supabase-js. Ele lê a sessão pelo signal `AuthService.sessao`, como manda a Seção 2.1.
- **Dependências (Seção 4):** features importam só de `core/` e de `@angular/router`. Está dentro da regra.
- **Sintaxe:**
  - usa `inject()` (ID15);
  - o estado é um `computed()` (ID10);
  - o template usa `@if` (ID6);
  - o link usa `RouterLink` com um array de segmentos, sem URL montada à mão.
- **Tailwind (ID5):** só classes utilitárias com os tokens já existentes (`primaria`, `borda`, `superficie`, `texto`), sem valores duplicados.
- **Segredos e URLs:** nenhum no código.
- **Erros:** o diff não acrescenta nenhum tratamento de erro, então não há falha engolida.
- **Comentário em `ride-offer-detail.ts:40-41`:** está correto.
  - Ele diz que `driverId` é o e-mail; a Seção 6.1 confirma (o service entrega `driver_email` em `driverId`).
  - Ele diz que o RLS repete as duas regras; confere com `supabase/schema.sql:119-121` e `:134-136` (`driver_id = auth.uid() and departure_time > now()`).
- **Testes:**
  - verificam o que a pessoa vê: rótulo, `href`, se é link ou botão;
  - o relógio simulado só falsifica `Date` e é restaurado no `afterEach`;
  - o terceiro teste usa 07:31 contra a saída às 07:30, o que testa bem a fronteira de "já passou";
  - nada depende de nomes internos do componente.

## Sugestões (não bloqueiam)
- **`computed` que lê `Date.now()` (`ride-offer-detail.ts:42-46`):** `Date.now()` não é um signal, então o `computed` só recalcula quando a sessão ou a oferta mudam. Quem deixar a tela aberta além do horário de saída continua vendo "Editar" e "Excluir". O prejuízo é pequeno, porque o RLS recusa a alteração (CA7 no banco). Mas a tela mostra uma ação que vai falhar, e as Tarefas 9 e 10 precisam tratar essa recusa com uma mensagem. Vale deixar registrado para elas.
- **A regra "horário no futuro" já existe em três lugares no front:**
  - `core/services/ride-offer.service.ts:152` (`Date.parse(oferta.departureTime) > Date.now()`);
  - `features/driver/ride-offer-form/horario-futuro.validator.ts:8`;
  - agora `ride-offer-detail.ts:45`.

  Cada cópia é uma linha só, e o validador trabalha sobre o valor de um formulário, por isso não reprovo: criar uma abstração para isso seria quase indireção sem ganho. Se aparecer uma quarta cópia (por exemplo, na tela de edição da Tarefa 5), vale juntar numa função pura em `core/`.
- **`ride-offer-detail.spec.ts`:** a constante `DONO` repete o literal `'fulano@alunos.utfpr.edu.br'`, que já aparece no `driverId` da fixture `oferta()` (linha 20). Se a fixture usasse `DONO`, os dois não poderiam divergir.
- **Link para uma rota que ainda não existe:** "Editar" aponta para `/ofertas/<id>/editar`, que só nasce na Tarefa 5. Hoje o clique cai na página "não encontrada" (rota `**`, Tarefa 1). O despacho já aceitou esse limite; anoto só para que a Tarefa 5 não esqueça.

## Observações fora do escopo deste diff
- Nenhuma.
