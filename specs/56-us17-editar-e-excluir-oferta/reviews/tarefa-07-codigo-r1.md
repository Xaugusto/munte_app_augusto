# Parecer de código: Tarefa 7 (US17, #56)

**Veredito:** APROVADO

Revisei o diff `git diff fbc6723b292e0d0ba1bdbbc5759657a679d0180d` inteiro. Ele mexe em três arquivos, todos em `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-edit\`: `ride-offer-edit.ts`, `ride-offer-edit.html` e `ride-offer-edit.spec.ts`. Usei `docs/architecture.md` como régua.

Rodei pelo PowerShell com `C:` maiúsculo:
- `npm test`: 29 arquivos e 281 testes passaram.
- `npm run lint`: terminou sem erros nem avisos.

## Apontamentos (bloqueiam)
Nenhum.

Itens que conferi e estão de acordo:
- **Camada (Seção 1, Data Layer Rule):** o componente só chama `RideOfferService.atualizar`. Ele não usa `HttpClient` nem fala com o Supabase direto. Os erros que ele testa vêm de `core/services`, o que a regra de dependência da Seção 4 permite (`features` importa `core`).
- **Sintaxe (Seção 1, ID6, ID10, ID15):**
  - o estado é feito com `signal()` e `computed()` (`falhaDeRede`, `enviando`, `rotuloDoBotao`);
  - a injeção usa `inject(ErrorHandler)`;
  - o template usa `@if`.
- **Botão (ID24):** ficou `[disabled]="form.invalid || enviando()"`, igual ao texto do ID24.
- **Envio duplo:** a trava `|| this.enviando()` em `salvar()` cobre também o submit pelo Enter, que não passa pelo botão. O comentário que já existia explica por quê.
- **Nenhum erro é engolido:**
  - `FalhaDeRedeError` e `OfertaNaoAlteradaError` mostram o aviso na tela;
  - qualquer outro erro desliga `enviando` e vai para `errorHandler.handleError(erro)`, como você decidiu (segue a US01);
  - os testes provam os dois caminhos, inclusive o 500 com `HttpErrorResponse`.
- **Segue o padrão do repositório:** o código repete o padrão já usado em `ride-offer-form.ts` (linhas 59–66 e 94–123) e em `login.ts`: os mesmos nomes `falhaDeRede` e `enviando`, o rótulo calculado, e `enviando` continua ligado depois do sucesso. Não cria uma abstração nova para um caso só.
- **Sem segredo nem URL no código.**
- **Testes:** encontram os elementos pelo que a pessoa vê (`role="alert"`, texto do botão, rótulos dos campos, URL do Router). Trocam só as fronteiras: o service e o `ErrorHandler`. Não leem signals nem membros `protected`, então uma refatoração interna não os quebra.

## Sugestões (não bloqueiam)
- **Nome do signal:** `falhaDeRede` (`ride-offer-edit.ts:53`) também fica ligado quando o banco recusa (`OfertaNaoAlteradaError`), o que não é falha de rede. O nome vem do plano e o comentário logo acima explica. Mesmo assim, um nome como `falhaAoSalvar` diria a verdade a quem ler daqui a três semanas. É só legibilidade: nada quebra.
- **Bloco repetido:** `alertaDeFalha`, `botaoDeEnvio` e o par de `beforeEach`/`afterEach` com relógio falso se repetem nos dois `describe` novos de `ride-offer-edit.spec.ts`. Daria para subir o relógio falso para um nível acima. É só estilo.

## Observações fora do escopo deste diff
- **Padrão copiado em três telas:** o mesmo trecho de envio (`falhaDeRede`, `enviando`, rótulo, ramificação do `error` com `ErrorHandler`) agora existe em `login.ts`, `ride-offer-form.ts` e `ride-offer-edit.ts`. Não é regra de negócio, é estado de tela, então não bloqueia aqui. Se surgir uma quarta tela, vale abrir uma Issue de manutenção para avaliar um helper comum.
- **Para a Tarefa 8 (Cancelar/descarte):** o `subscribe` em `salvar()` não é cancelado quando a tela é destruída. Se a pessoa sair da tela com o envio ainda pendente, o `next` ainda roda e navega para `/ofertas/<id>?atualizada=1`. Hoje não há saída possível durante o envio. Mas quando a Tarefa 8 colocar o "Cancelar" e o `canDeactivate`, vale decidir se o "Cancelar" fica desligado enquanto `enviando()` está ligado, ou se a inscrição é cancelada na saída.
