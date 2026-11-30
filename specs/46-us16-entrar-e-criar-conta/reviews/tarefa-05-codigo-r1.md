# Parecer de Código — Tarefa 5

**Veredito:** APROVADO

**Testes executados:** `npm run test:ci` em `apps/web` — 25 arquivos, 209 testes, todos verdes. (O `npm run build` não foi executado: a permissão de shell deste revisor libera apenas comandos de teste/git.)

## Apontamentos (bloqueiam)

Nenhum.

O que a tarefa exigia está cumprido no diff:

- **`inject()` antes do `await`** — `auth.guard.ts:6-7` injeta `AuthService` e `Router` antes de `await authService.restaurarSessao()` em `auth.guard.ts:9`. O `Router` fica capturado, então `createUrlTree` em `auth.guard.ts:11` roda fora do contexto de injeção sem quebrar.
- **Devolve `UrlTree`, sem navegação imperativa** — `auth.guard.ts:11` retorna `router.createUrlTree(['/entrar'])`; não há `router.navigate` no guard.
- **Espera a restauração de fato** — `auth.guard.spec.ts:58-81` segura a promessa de `restaurarSessao()`, prova que o guard não decidiu antes (`decidiu === false`) e só então libera.
- **Rotas protegidas** — `app.routes.ts:47` adiciona `canActivate` em `ofertas/:id`; `inicio`, `ofertas/nova` e `caronas` já estavam protegidas. `auth.guard.spec.ts:121-132` cobre as quatro rotas via `RouterTestingHarness`, e a asserção de `restaurarSessao` chamado uma vez impede falso positivo de rota que redirecionaria por conta própria.
- **Regras estritas de Angular** — nada a apontar: sem `standalone: true`, sem `NgModule`, sem control flow legado, sem `any`, sem `constructor`, sem CSS por componente e sem valores de estilo; nenhuma camada importada fora da direção permitida (`core` → `core`).

## Sugestões (não bloqueiam)

- **Restauração repetida a cada navegação** — `auth.guard.ts:9` chama `restaurarSessao()` em toda ativação de rota, enquanto ID19 e a Seção 2.1 falam em aguardar a **restauração inicial** da sessão. Não há quebra funcional observada, mas cada navegação repete `getSession()` (e, se o token estiver vencido, pode disparar refresh). Vale cachear a promessa de restauração no `AuthService` ou só restaurar quando `autenticado()` ainda não foi resolvido.
- **Fake do `AuthService` duplicado em cinco specs** — `app.spec.ts:31-38`, `auth-callback.spec.ts:33-39`, `ride-offer-detail.spec.ts:81-88`, `ride-offer-form.spec.ts:61-65` e `ride-search.spec.ts:93-97`. Como `useValue` não é checado estruturalmente, a próxima mudança de superfície do `AuthService` (a Tarefa 6 acrescenta `sair()`) tende a exigir edição em cinco lugares e pode passar despercebida. Um helper fake compartilhado reduziria o atrito.
- **`/auth/callback` público não é provado** — a decisão do CA5 (`spec.md:24`) diz que só `/entrar` **e o retorno do link** são públicos, mas `auth.guard.spec.ts:112-119` cobre apenas `/entrar`. A rota hoje não tem guard (`app.routes.ts:17-21`); um teste de harness garantiria que ela continue assim.
- **Asserção exata de chamada** — `toHaveBeenCalledTimes(1)` em `auth.guard.spec.ts:73,87,95,129` acopla o teste ao número de restaurações. Se a sugestão de cache for adotada, o teste falha mesmo com comportamento correto. Preferir asserção de “foi chamado” + a prova de ordenação (que já existe e é a parte valiosa).
- **`iniciarGuard()` com `Promise.resolve` + cast** — `auth.guard.spec.ts:49-55` envolve o retorno em `Promise.resolve` e força `as Promise<boolean | UrlTree>`. Funciona, mas o cast esconde do compilador a forma real do guard; uma versão `async` que apenas retorna `authGuard(...)` ficaria mais legível e sem cast.

## Observações fora do escopo deste diff

- `AuthService` ainda mantém o legado `CHAVE_DA_SESSAO`, `lerSessao()` e `munte.sessao` (`core/services/auth.service.ts:7,157-161`). É o planejado para a Tarefa 8, não foi tocado aqui.
- A asserção de texto `'Você entrou como fulano@...'` em `auth.guard.spec.ts:107-109` acopla o teste do guard ao template da tela Início; é pré-existente ao diff, mas é candidata a simplificação numa manutenção futura.
