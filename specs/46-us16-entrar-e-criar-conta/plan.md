# Plano — Issue #46

## Decisões técnicas

- `@supabase/supabase-js` entra em `apps/web/package.json`; o client é criado uma única vez por um provider/factory em `core/services/` e injetado no `AuthService` por um token de injeção. Componentes, guard, interceptor e demais services não acessam o client diretamente.
- `apps/web/src/environments/environment.ts` e `environment.development.ts` ficam com `supabase: { url, publishableKey }`, indentação de 2 espaços e os valores públicos atuais; nenhuma chave `sb_secret_` entra no repositório ou no bundle.
- Toda suíte de testes substitui o provider do client por um objeto falso com `vi.fn` (signInWithOtp, getSession, onAuthStateChange, signOut). Nenhum teste chama `createClient`, rede ou Supabase de verdade; o HttpClient continua simulado com `provideHttpClientTesting()`.
- Para cada tarefa terminar verde, a API pública antiga é mantida até o consumidor ser trocado: `solicitarLink(email): Observable<string>` sobrevive até a Tarefa 3 e `confirmarLink(token): Observable<ResultadoDaConfirmacao>` até a Tarefa 4. Não há tarefa que troque service e consumidor em momentos diferentes sem um shim compatível.
- O `AuthService` expõe `solicitarLink(email)`, `confirmarAcesso()`, `sair()`, `restaurarSessao(): Promise<void>` e os signals `sessao`, `autenticado` e `accessToken`. Os consumidores passam a viver somente da sessão do supabase-js; os artefatos físicos do legado (`magicLinks` no `db.json`, helpers de `munte.sessao` e `TODO #25`) só são removidos na Tarefa 8, de modo que o teste dela falha antes por eles.
- O retorno do link continua em `/auth/callback`: o supabase-js consome os tokens da URL, o componente chama `confirmarAcesso()` e o `emailRedirectTo` é montado a partir de `window.location.origin`. O parâmetro `token` da query deixa de existir na Tarefa 4, junto com `confirmarLink`.
- Domínio é validado no front por igualdade exata a `@alunos.utfpr.edu.br`, sem chamada ao client. Erros do client viram mensagens em português: link inválido/expirado, falha de rede, excesso de envios e falha no `signOut`.
- `authGuard` é funcional e aguarda `restaurarSessao()` antes de decidir. Só `/entrar` e `/auth/callback` são públicos; `inicio`, `ofertas/nova`, `caronas` e `ofertas/:id` passam a exigir sessão.
- `authInterceptor` é funcional e registrado com `provideHttpClient(withInterceptors([...]))`; anexa `Authorization: Bearer` somente quando há sessão e a URL começa com `API_URL`. ViaCEP nunca recebe o cabeçalho.
- A ação "Sair" fica na tela Início. Se `signOut` falhar — inclusive com erro sem rede — a sessão local não é limpa, não há navegação e o botão "Tentar novamente" reapresenta a ação.
- O pacote ainda não está instalado; o registry aponta `2.120.0`. A Tarefa 1 fixa a versão efetiva e confere `node_modules/@supabase/supabase-js/package.json`. A Tarefa 6 reconfirma nessa versão que `signOut()` sem argumentos usa o escopo padrão `global` (nunca `local`) e devolve `{ error }` sem rejeitar; o fake segue exatamente esse contrato.
- Os dados do app permanecem no json-server. `driverId` continua sendo o e-mail da sessão real do Supabase Auth e o ponto de troca de fonte recebe `// TODO #47`. O envio de e-mail recebe `// TODO #48` (SMTP próprio) e a validação de domínio recebe `// TODO #49` (allowlist no Supabase).
- Configuração manual a fazer agora, fora do PR: cadastrar as Redirect URLs local `http://localhost:4200/auth/callback` e de produção no painel do Supabase e ajustar a validade do link para 1 hora. SMTP (#48) e restrição de domínio (#49) ficam registrados como pendências manuais na entrega.

## Tarefas

- [x] **Tarefa 1 — instalar o client e preparar os environments**
  - Cobre: base técnica para CA1, CA2, CA3, CA4, CA6, CA7 e CA11 (nenhum critério é provado isoladamente)
  - Teste primeiro: `supabase-client.spec.ts` prova que o factory lê `environment.supabase.url` e `environment.supabase.publishableKey`, que o provider pode ser substituído por um cliente falso sem chamar `createClient` e que nenhuma chave `sb_secret_` aparece. Falha antes porque a dependência, o provider e as propriedades renomeadas não existem.
  - Arquivos previstos: `apps/web/package.json`, `package-lock.json`, `apps/web/src/environments/environment.ts`, `environment.development.ts`, `apps/web/src/app/core/services/supabase-client.ts` + spec, `app.config.ts`
  - Fecha verde: `npm run test:ci` e `npm run build` em `apps/web`

- [x] **Tarefa 2 — reescrever o AuthService para envio de link, domínio e erros**
  - Cobre: CA2, CA9, CA10
  - Teste primeiro: `auth.service.spec.ts`, com cliente falso, prova que `solicitarLink` chama `signInWithOtp` com `emailRedirectTo`, que `gmail.com` e `@utfpr.edu.br` são rejeitados sem chamar o client, que erro 429 produz "Muitos pedidos de link. Aguarde alguns minutos e tente novamente.", que erro sem rede produz "Não foi possível enviar o link. Verifique sua conexão e tente novamente." e que repetir o mesmo e-mail aponta para o mesmo usuário. Mantém `solicitarLink(email): Observable<string>` e `confirmarLink(token)` como shims para não quebrar login/callback. Falha antes porque o service ainda grava `magicLinks` no json-server. O teste também prova que o token da query não é o e-mail, que ele é aceito apenas uma vez no callback e que o token de injeção do client continua sem `providedIn: 'root'`.
  - Injeção do client: `SUPABASE_CLIENT = new InjectionToken<SupabaseClient>('SUPABASE_CLIENT')` fica em `supabase-client.ts` sem `providedIn: 'root'`; `provideSupabaseClient()` no `app.config.ts` é a única fonte de registro, e o `AuthService` usa `inject(SUPABASE_CLIENT)` direto como campo, sem `Injector` ou `runInInjectionContext`.
  - Shims legados até as Tarefas 3 e 4: `solicitarLink` gera um token aleatório efêmero em memória no `AuthService`, anexa esse valor como `?token=` na URL de retorno e nunca usa o e-mail como token; `confirmarLink` valida o token contra esse valor e consome o token uma única vez, invalidando-o após o uso. Nenhum desses shims grava em `/magicLinks` nem cria sessão paralela fora do supabase-js.
  - Arquivos previstos: `core/services/auth.service.ts` + spec, `core/services/supabase-client.ts`, comentários `// TODO #48` no envio e `// TODO #49` na validação de domínio
  - Fecha verde: `npm run test:ci`, `npm run build` e `npm run lint` em `apps/web`

- [x] **Tarefa 3 — trocar a tela Entrar pelo link real**
  - Cobre: CA9, CA10
  - Teste primeiro: `login.spec.ts` prova que o quadro "E-mail simulado" e o link clicável desaparecem, que o sucesso mostra "Enviamos um link de confirmação para <e-mail>. Abra o e-mail para entrar.", que excesso de envios mostra a mensagem específica e mantém o e-mail, que falha de rede mostra "Tentar novamente" e que e-mail fora do domínio mostra "e-mail não permitido ou link inválido". Aqui `solicitarLink` passa a `Observable<void>`; `confirmarLink` segue disponível para o callback. Falha antes porque a tela ainda exibe o link gerado localmente.
  - Arquivos previstos: `features/auth/login/login.ts`, `login.html`, `login.spec.ts`, `core/services/auth.service.ts` + spec
  - Fecha verde: `npm run test:ci` e `npm run build` em `apps/web`

- [x] **Tarefa 4 — concluir o acesso no callback e manter a sessão**
  - Cobre: CA1, CA2, CA3, CA6, CA9
  - Teste primeiro: `auth.service.spec.ts` prova que `restaurarSessao()` usa `getSession()` e `onAuthStateChange()` do cliente falso e atualiza `sessao`, `autenticado` e `accessToken`; `auth-callback.spec.ts` prova que a conclusão sem parâmetro `token` navega para `/inicio` com o e-mail real, que a falha de comunicação mostra "Não foi possível concluir seu acesso. Verifique sua conexão e tente novamente." com "Tentar novamente" e que link inválido ou expirado mostra "e-mail não permitido ou link inválido" com a opção "Solicitar novo link" para `/entrar`; `inicio.spec.ts` prova o e-mail da sessão. Verificação manual (fora da suíte): repetir o acesso com o mesmo e-mail e conferir em Supabase > Authentication > Users que existe um único usuário (CA2). Falha antes porque o callback usa o token do json-server.
  - Arquivos previstos: `core/services/auth.service.ts` + spec (com a saída de `confirmarLink`), `features/auth/auth-callback/auth-callback.{ts,html,spec.ts}`, `features/inicio/inicio.{ts,html,spec.ts}`, `app.routes.ts`
  - Fecha verde: `npm run test:ci` e `npm run build` em `apps/web`

- [x] **Tarefa 5 — fazer o guard aguardar a restauração e proteger as rotas**
  - Cobre: CA3, CA5, CA8
  - Teste primeiro: `auth.guard.spec.ts` prova que o guard espera `restaurarSessao()`, libera com sessão e devolve `UrlTree` para `/entrar` sem sessão; teste com `RouterTestingHarness` prova que `inicio`, `ofertas/nova`, `caronas` e `ofertas/:id` redirecionam sem sessão. Falha antes porque o guard decide de forma síncrona e `ofertas/:id` é pública.
  - Arquivos previstos: `core/guards/auth.guard.ts` + spec, `app.routes.ts`, specs de busca/detalhe que passam a fornecer `AuthService` falso
  - Fecha verde: `npm run test:ci` e `npm run build` em `apps/web`

- [x] **Tarefa 6 — colocar "Sair" na Início, inclusive sem rede**
  - Cobre: CA4, CA7
  - Teste primeiro: conferir na versão instalada que `signOut()` sem argumentos usa o escopo padrão `global` e devolve `{ error }` sem rejeitar. `inicio.spec.ts`, com `signOut` falso devolvendo `{ error: new Error('sem rede') }`, prova que o sucesso encerra a sessão e navega para `/entrar`, e que o erro sem rede mantém `autenticado()`, não navega e mostra "Não foi possível sair. Verifique sua conexão e tente novamente." com "Tentar novamente". O service chama sempre `signOut()`, nunca `signOut({ scope: 'local' })`. Falha antes porque não há botão nem método `sair()`.
  - Arquivos previstos: `core/services/auth.service.ts` + spec, `features/inicio/inicio.{ts,html,spec.ts}`
  - Fecha verde: `npm run test:ci` e `npm run build` em `apps/web`

- [x] **Tarefa 7 — enviar o token só para a API do app**
  - Cobre: CA11
  - Teste primeiro: `auth.interceptor.spec.ts` prova que uma requisição para `API_URL` com sessão leva `Authorization: Bearer <token>`, que a mesma URL sem sessão e que `VIACEP_URL` não levam o cabeçalho, e que chamadas do client Supabase não passam pelo HttpClient. Falha antes porque não há interceptor nem `accessToken()`.
  - Arquivos previstos: `core/interceptors/auth.interceptor.ts` + spec, `app.config.ts`, `core/services/endereco.service.spec.ts` se necessário
  - Fecha verde: `npm run test:ci` e `npm run build` em `apps/web`

- [x] **Tarefa 8 — remover o login simulado e o legado**
  - Cobre: CA2, CA3, CA8
  - Teste primeiro: `auth.service.spec.ts` atualizado prova que não há leitura/escrita de `munte.sessao` nem POST/PATCH em `/magicLinks`; a busca no código prova ausência de `magicLinks`, `munte.sessao`, "E-mail simulado" e `TODO #25`; `ride-offer.service.spec.ts` prova que `driverId` continua sendo o e-mail da sessão real. Falha antes porque `db.json` ainda tem `magicLinks` e o AuthService ainda guarda `CHAVE_DA_SESSAO`, os helpers de `munte.sessao` e os `TODO #25`, deixados de propósito para esta tarefa.
  - Arquivos previstos: `core/services/auth.service.ts` + spec, `features/auth/login/login.html`, `apps/api/db.json`, `core/config/api.config.ts`, `core/services/ride-offer.service.ts` + spec com `// TODO #47`
  - Fecha verde: `npm run test:ci` e `npm run build` em `apps/web`

- [x] **Tarefa 9 — distinguir falha de rede de link inválido no callback**
  - Cobre: CA6
  - Teste primeiro: `auth.service.spec.ts` prova que, quando o cliente não consegue processar o link por falha de comunicação, `confirmarAcesso()` emite `FalhaAoConcluirAcessoError` (mensagem "Não foi possível concluir seu acesso. Verifique sua conexão e tente novamente.") e nunca `LinkInvalidoError`; `auth-callback.spec.ts` prova que "Tentar novamente" reprocessa o link (não apenas repete o mesmo erro) e conclui quando a rede volta, que link inválido/expirado continua exibindo "e-mail não permitido ou link inválido" e que o teste de CA6 não mascara a falha mockando `getSession()` com `error`. Falha antes porque, na versão instalada (2.120.0), o `getSession()` devolve `{ session: null, error: null }` quando a falha de rede ocorre na inicialização e a inicialização do client é one-shot.
  - Arquivos previstos: `core/services/auth.service.ts` + spec, `features/auth/auth-callback/auth-callback.{ts,html,spec.ts}`
  - Fecha verde: `npm run test:ci`, `npm run build` e `npm run lint` em `apps/web`
  - Observação: conferir em `node_modules/@supabase/supabase-js/package.json` a versão 2.120.0 e o comportamento de `getSession()`/tratamento da URL antes de escolher a estratégia de retry (ex.: reter os parâmetros de autenticação da URL antes do consumo e reprocessá-los, ou reidratar a sessão), sem esconder a distinção entre rede e link inválido.

- [x] **Tarefa 10 — alinhar o PRD da US16 com a spec (CA9–CA11)**
  - Cobre: CA9, CA10, CA11 (documentação)
  - Teste primeiro: não há teste automatizado; a conferência é por inspeção — `docs/prd.md` na US16 passa a listar os onze critérios da spec, com CA9 (domínio/link inválido), CA10 (falha/429 ao pedir o link, mantendo o e-mail) e CA11 (`Authorization: Bearer` só na `API_URL`, nunca no ViaCEP) marcados como atendidos, coerentes com `specs/46-us16-entrar-e-criar-conta/spec.md`. Falha antes porque o PRD só tem os oito critérios originais.
  - Arquivos previstos: `docs/prd.md`
  - Fecha verde: `npm run test:ci`, `npm run build` e `npm run lint` em `apps/web` (garantir que nada quebrou)

## Critérios sem tarefa
