# Parecer de Código — Tarefa 1

**Veredito:** APONTAMENTOS

Verificação: `git diff 2041fdf` lido inteiro (9 arquivos, +188/−57, tudo no índice). `npm test` pelo PowerShell com `C:` maiúsculo deu 18 arquivos e 129 testes verdes. `npm run lint` (`eslint .`) não acusou nada. Não alterei nenhum arquivo.

O código de produção está correto: `shell.ts` e `shell.html`, `app.ts` e `app.html` só com `<router-outlet />`, e `app.routes.ts` com `{ path: '', component: Shell, children: [...] }`. O redirect e a ordem `ofertas/nova` antes de `ofertas/:id` foram preservados, as classes do host passaram do `App` para o `Shell`, e `Shell` só importa `RouterOutlet`, `Header` e `Footer`. O único problema está no teste da pasta `shared/`.

## Apontamentos (bloqueiam)

1. **`shell.spec.ts`, que fica em `shared/`, depende de `core/` e `features/` pelas rotas reais e repete a chave interna do AuthService**
   - `apps/web/src/app/shared/components/shell/shell.spec.ts:6`: `import { routes } from '../../../app.routes';`. O `app.routes.ts` importa direto `./core/guards/auth.guard` e `./core/guards/confirmar-descarte.guard`, e o `authGuard` usa o `AuthService` real. A navegação para `/entrar` e `/inicio` também carrega `features/auth/login` e `features/inicio`.
   - `shell.spec.ts:9-11`: `const CHAVE_DA_SESSAO = 'munte.sessao';`. É uma cópia da constante de `apps/web/src/app/core/services/auth.service.ts:8`. O teste cria a sessão escrevendo no armazenamento que só o service deveria conhecer (linhas 59 e 78). O comentário diz que isso foi feito para não importar `core/`, mas a dependência de `core/` continua lá, só que escondida. O teste ficou preso ao detalhe de como o `core/` guarda a sessão.
   - `shell.spec.ts:73-74` e `83-84`: o teste confere o que as telas de `features/` mostram: `main app-login`, `main input[type="email"]` e `main app-inicio` com o texto `'Você entrou como fulano@alunos.utfpr.edu.br'`.
   - Regra violada: `docs/architecture.md` seção 4, "shared/* → NÃO importa core/* nem features/*". Seção 8, "Regra imutável: A troca de fonte de dados atinge apenas os Services em core/services/". Seção 2, "Componentes, guards, interceptors não mudam".
   - Precedente no repositório: `apps/web/src/app/shared/components/header/header.spec.ts:13` testa o Header com uma rota local (`TelaEntrarDeTeste`), sem as rotas reais. O `app.spec.ts` antes do diff fazia o mesmo com `TelaTeste`.
   - Prejuízo concreto:
     - Na Entrega 3 (#25) a sessão sai do `localStorage` `munte.sessao` e passa para o Supabase. Os testes das linhas 58-66 e 77-86 vão quebrar, e eles estão em `shared/`, que não mudou. Isso contraria a regra de que a migração mexe só em `core/services/`.
     - Se o texto de boas-vindas do `Inicio` ou o markup do `Login` mudar, a suíte da casca também quebra.
     - Quando a Tarefa 2 puser `/caronas` atrás do `authGuard`, o mesmo acoplamento vai se repetir.
   - Direção possível (a decisão é sua): separar em duas partes.
     - Em `shared/`, o `shell.spec.ts` testa o `Shell` com uma rota de teste local, `{ path: '', component: Shell, children: [{ path: 'x', component: TelaTeste }] }`: Header, `<main>` com a tela, Footer.
     - A prova "com as rotas reais, a casca é a rota pai de `/entrar` e `/inicio`" vai para a raiz do app (`app.spec.ts`, ou um `app.routes.spec.ts`), onde importar `core/` e `features/` é permitido.
   - Atenção: isso contradiz o texto do plano, que diz "`shell.spec.ts` prova, com as rotas reais...". O plano e o `architecture.md` estão em conflito nesse ponto. O implementador seguiu o plano, e quem desempata na triagem é você.

## Sugestões (não bloqueiam)

- **Teste de layout preso a classes Tailwind** (`shell.spec.ts:88-97`). Ele exige `p-4`, `md:p-8`, `bg-background` e `text-texto`. Qualquer ajuste de espaçamento ou de token quebra o teste sem que a estrutura mude. Faz sentido proteger a mudança das classes do `App` para o `Shell`, porque o jsdom não calcula layout. Mas bastaria conferir só as classes de estrutura (`flex`, `min-h-screen`, `flex-col` no host e `flex-1` no `<main>`).
- **CA7 testado duas vezes**. `app.spec.ts:21-35` e `shell.spec.ts:68-75` conferem a mesma coisa: `/entrar` com as rotas reais e a sequência `app-header`, `main`, `app-footer`. Se o apontamento 1 for aceito, sobra um só lugar: o `app.spec.ts` confere `router-outlet` e `app-shell`, e o teste da casca confere o interior dela.
- **`app.spec.ts:16`** usa `provideRouter(routes)` sem `withComponentInputBinding()`. O `app.config.ts:10` e as outras suítes usam. Hoje não faz diferença, porque o teste só abre `/entrar`. Mas se alguém mudar a URL para `/ofertas/:id`, o teste diverge do bootstrap real (ID16).
- **`login.spec.ts:38-42` e `ride-offer-form.spec.ts:86-96`**: trocar `routeNativeElement` por `query(By.directive(...))` está correto e não depende da estrutura da casca. Só um detalhe: o `expect` dentro do helper faz a falha aparecer como asserção do teste que chamou. Isso é aceitável.

## Observações fora do escopo deste diff

- `apps/web/src/app/core/guards/auth.guard.spec.ts:12` já importava `../../app.routes` antes deste diff, ou seja, `core/` dependia de `features/` (carregadas sob demanda) através das rotas. Com este diff, o `app.routes.ts` passa a importar direto `shared/components/shell/shell`. Então essa suíte de `core/` agora depende também de `shared/`, o que contraria "core/* → NÃO importa ... shared/*". A importação é antiga, mas o diff deixou a situação pior. Pode virar uma Issue de manutenção, junto com uma definição no `architecture.md` de onde os testes que usam as rotas reais podem ficar.
- As suítes de `features/` (`login`, `auth-callback`, `ride-offer-detail`, `ride-offer-form`) também importam `app.routes`, que fica na raiz do app. A seção 4 não diz se `features/` pode importar a raiz. Vale escrever isso no documento.
- O ID18 do `architecture.md` ainda mostra o exemplo com `loadChildren`. O plano já prevê atualizar no fechamento; está registrado aqui só para não esquecer.

Arquivos citados:
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\shared\components\shell\shell.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\shared\components\shell\shell.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.routes.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\app.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\services\auth.service.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\core\guards\auth.guard.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\shared\components\header\header.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\auth\login\login.spec.ts
- c:\Users\Gabriel\Desktop\munte_app\apps\web\src\app\features\driver\ride-offer-form\ride-offer-form.spec.ts
