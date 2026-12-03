# Parecer de Código — Tarefa 1

**Veredito:** APROVADO

Diff revisado: `git diff 8051187 -- apps`. O trabalho está no índice, não commitado. São 4 arquivos e 83 linhas novas:
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.routes.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\nao-encontrada\pagina-nao-encontrada.ts`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\nao-encontrada\pagina-nao-encontrada.html`
- `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\nao-encontrada\pagina-nao-encontrada.spec.ts`

Rodei pelo PowerShell com `C:` maiúsculo. `npm test` passou: 26 arquivos, 231 testes. `npm run lint` (eslint) terminou sem nenhum erro.

## Apontamentos (bloqueiam)
Nenhum.

Itens conferidos contra o `docs/architecture.md`:
- **Componente:** é standalone e não declara `standalone: true` (Seção 1, ID4). Importa só `RouterLink` e não usa NgModule. Não tem estado, então signals não se aplicam.
- **Lazy loading:** as duas rotas usam `loadComponent` (Seção 1, Lazy Loading).
- **Rotas dentro da casca:** as duas rotas são filhas do `Shell` (ID18). O `'**'` é o último filho, como o plano exige, e há um comentário explicando por quê.
- **Sem authGuard:** isso segue a decisão do usuário e está explicado em comentário na rota.
- **Camadas e dependências:** a página fica em `features/` e não importa nada de `core/` nem de `shared/`. Não fala com servidor (Data Layer Rule) e respeita a regra de dependência da Seção 4.
- **Estilo:** usa só utilitários do Tailwind com os tokens do tema (`border-borda`, `bg-superficie`, `text-texto`, `bg-primaria`, `primaria-hover`). Nenhum valor visual está fixo no código (ID5).
- **Segredos e erros:** não há segredo nem URL de ambiente no código, e nenhum tratamento de erro engole falha.
- **Teste:** usa as rotas reais (`provideRouter(routes)`) e o `RouterTestingHarness`. Ele confere o comportamento visível: o título no `h1`, a frase, o link encontrado pelo texto com `href="/inicio"` e a casca. Não depende de classe CSS nem de detalhe interno do componente.

## Sugestões (não bloqueiam)
- **`app.routes.ts:49-65` — o mesmo `loadComponent` aparece duas vezes.** As rotas `pagina-nao-encontrada` e `'**'` repetem a mesma função de import. O plano (plan.md, linha 18) pede explicitamente as duas rotas para a mesma página, então isso não é desvio. Dá para extrair a função para uma constante local, mas o ganho é pequeno.
  - Não sugiro trocar o `'**'` por `redirectTo: 'pagina-nao-encontrada'`: isso mudaria a URL que a pessoa vê, e essa é uma decisão de produto, não de código.
- **`pagina-nao-encontrada.spec.ts:18-27` — helpers copiados do `shell.spec.ts`.** As funções `abrir` e `filhosDe` são cópias quase literais de `abrirCasca` e `filhosDe` em `c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\shared\components\shell\shell.spec.ts:24-33`. Por enquanto são só dois usos. Se um terceiro teste precisar conferir que a tela está dentro da casca, vale um helper de teste compartilhado.
- **`pagina-nao-encontrada.spec.ts:32` — o teste depende da estrutura interna do Shell.** A asserção `['app-header', 'main', 'app-footer']` falha se o Shell ganhar mais um filho direto. Ela atende a decisão do CA9 ("dentro da casca") e segue o mesmo padrão do `shell.spec.ts`. Uma alternativa mais tolerante é conferir só `casca.querySelector('main app-pagina-nao-encontrada')` e a presença de `app-header` e `app-footer`.

## Observações fora do escopo deste diff
- **Pasta nova não registrada na arquitetura.** A árvore da Seção 4 do `c:\Users\Gabriel\Desktop\munte_app\docs\architecture.md` ainda não lista `features/nao-encontrada/`. O plano (plan.md, linha 35) já prevê essa atualização da arquitetura dentro da US17. Só registro aqui para ela não ficar de fora antes do PR.
- **Classes do botão principal repetidas.** O mesmo conjunto de classes (`rounded-lg border border-primaria bg-primaria px-4 py-2 ... text-white hover:... focus-visible:...`) já se repetia em 4 templates antes deste diff: `auth-callback.html`, `login.html`, `ride-offer-form.html` e `inicio.html`. Esta tarefa adiciona o quinto. Isso é um padrão anterior a esta tarefa. Um componente ou diretiva de botão em `shared/components/`, que a Seção 4 prevê ("Button"), pode virar uma Issue de manutenção.
