🏗️ Architecture Decision Record (ADR) — Caronas UTFPR
Projeto: Caronas UTFPR

Versão: 1.10.0 · US17: editar e excluir a própria oferta (resolver, página não encontrada, RLS com oferta futura)

Última atualização: 2026-12-03
🤖 Este documento é a régua técnica do semestre. O /utf-setup, os implementadores e os revisores consultam aqui. Dependência que não estiver aqui não entra no projeto.

1. Frontend — Angular 20+ (Standalone)
Linha de versão: Angular 20+ (número exato no package.json)
Padrões obrigatórios
Padrão	Descrição
Standalone Components	Padrão atual — não se escreve standalone: true
Signals	Estado reativo via signal() (writable) e computed()
Control Flow	@if / @for / @switch / @defer (não *ngIf/`*ngFor`)
Input/Output	input() / output() / model() como funções
Dependency Injection	inject() (não injeção via construtor)
Lazy Loading	Por rota de feature (loadComponent, loadChildren)
Framework CSS	Tailwind CSS v4 — abordagem utility-first; tokens visuais centralizados no CSS global conforme docs/design-tokens.md
Data Layer Rule	Componente não fala com servidor — todo acesso à API passa por Service/Repository; mudança de contrato mexe só nessa camada
Biblioteca de Autenticação	@supabase/supabase-js — client de Auth (signInWithOtp, getSession, onAuthStateChange) usado somente pelo AuthService em core/services/


2. Fonte de Dados — Por Fase
Fase	Tecnologia	Localização	Observação
MVP (Entrega 2)	json-server	apps/api/db.json	API fake local na porta 3001 — removida na Atividade 15 (#47): os dados passaram ao Supabase Postgres
Agora (Atividade 14)	Supabase Auth	Cloud (projeto Supabase da equipe)	Contas e sessão por link de confirmação, via @supabase/supabase-js; os dados do app continuam no json-server
Todas as fases	ViaCEP (API pública)	https://viacep.com.br/ws/<cep>/json/	Só leitura: endereço do ponto de encontro pelo CEP (US15, ID20), pelo EnderecoService — nunca recebe token
Entrega 3	Supabase (BaaS)	Cloud (projeto Supabase da equipe)	Postgres real + Realtime; o Auth é adotado a partir da Atividade 14
Atividade 15	Supabase Postgres (API REST)	Cloud (projeto Supabase da equipe)	Tabelas neighborhoods, pickup_points e ride_offers com RLS (Seção 6.1); os services trocam o json-server pela REST /rest/v1/ via HttpClient (Issue #47)

Regra de migração (dados): A troca da fonte de dados json-server → Postgres/Supabase atinge apenas os Services em apps/web/src/app/core/services/. Componentes, rotas, guards e interceptors não mudam por causa dessa troca.
Regra de migração (login): A ida para o Supabase Auth não é troca de fonte de dados — altera AuthService, as telas de login/callback (features/auth/), o authGuard e o authInterceptor. Isso acontece agora, na Atividade 14, sem migrar os dados do app.

2.1 Autenticação e sessão
As contas vivem no Supabase Auth: não há cadastro manual nem senha local (RN14). "Criar conta" é o primeiro acesso pelo link: o AuthService chama signInWithOtp e, com o padrão shouldCreateUser, a conta nova é criada já no pedido do link, não por formulário próprio; a sessão só existe depois que o aluno clica no link e o supabase-js a estabelece.
Fluxo: AuthService chama signInWithOtp({ email, options: { emailRedirectTo } }) → e-mail com link de confirmação válido por 1 hora → retorno pelo link em features/auth/ → supabase-js estabelece a sessão. E-mail fora de @alunos.utfpr.edu.br, link expirado ou inválido: bloqueia com "e-mail não permitido ou link inválido" e permite pedir outro (US12 CA1–CA4). Falha de rede no envio: informa o erro e permite nova tentativa (US12 CA6).
A sessão é mantida pelo @supabase/supabase-js e encapsulada no AuthService (getSession(), onAuthStateChange(), autenticado() e accessToken() via signals); componentes, guard e interceptor não acessam o client diretamente.
O authGuard espera a restauração da sessão pelo supabase-js antes de decidir, para não redirecionar quem já tem sessão válida. Sem sessão em rota protegida, exige novo link de confirmação (US13 CA5). O authInterceptor envia o token apenas para a API do app (API_URL) e somente quando houver sessão; nunca para o ViaCEP.

Dados no Supabase (Atividade 15): os services falam com o Supabase Postgres pelo HttpClient, direto na API REST (<url do projeto>/rest/v1/<tabela>, GET/POST/PATCH/DELETE no formato do PostgREST). O @supabase/supabase-js continua só com o login (AuthService). Motivo: toda requisição de dados passa pelo authInterceptor, que põe o apikey (chave publicável) e o Authorization: Bearer <token> apenas nas chamadas ao Supabase — nunca no ViaCEP — e trata a volta (401 leva a /entrar; servidor fora do ar vira mensagem compreensível). As colunas do banco são snake_case (driver_id, departure_time); a tradução para o camelCase dos modelos (driverId, departureTime) fica dentro dos services, para que as telas não mudem. Quem protege os dados é o RLS no banco (Seção 6.1); o guard só orienta a navegação.

2.2 Segredos e ambientes
O projeto Supabase é da equipe. A URL do projeto e a chave publicável (sb_publishable_...) ficam em apps/web/src/environments/environment.ts e environment.development.ts — podem ir para o Git e são lidas pelo client no navegador.
A chave secreta (sb_secret_) nunca vai para o repositório nem para o front-end; permanece apenas no Supabase (lado servidor). Nenhuma chave secreta entra no bundle de produção (ID28).
Pendências registradas (sem decisão nova):
- SMTP próprio: o envio padrão do Supabase só alcança membros da organização; é preciso configurar SMTP próprio para os e-mails institucionais dos alunos.
- Restrição de domínio no Supabase: hoje @alunos.utfpr.edu.br é validado na tela; garantir a restrição também no Auth do Supabase, não apenas no front-end, antes de considerar o login concluído.

3. Testes — Ferramentas e Comandos
Camada	Ferramenta	Comando (em apps/web)
Unit / Integration	Vitest + @angular/testing + @testing-library/angular	npm run test (watch) / npm run test:ci (CI + coverage)
E2E	Playwright	npm run e2e (UI) / npm run e2e:ci (headless CI)
Lint / Format	ESLint + @angular-eslint + Prettier	npm run lint / npm run format


Scripts raiz (package.json na raiz do repo):
{
  "scripts": {
    "dev": "npm run start --prefix apps/web",
    "start": "npm run start --prefix apps/web",
    "test": "npm run test --prefix apps/web",
    "test:ci": "npm run test:ci --prefix apps/web",
    "e2e": "npm run e2e --prefix apps/web",
    "e2e:ci": "npm run e2e:ci --prefix apps/web",
    "lint": "npm run lint --prefix apps/web",
    "format": "npm run format --prefix apps/web"
  }
}
4. Estrutura do Projeto
Monorepo (raiz)
/
├── apps/
│   ├── web/                 # Angular 20+ standalone app
│   └── api/                 # Vazia — reservada para API real futura (o db.json do json-server saiu na #47)
├── supabase/
│   └── schema.sql           # tabelas, CHECKs, RLS, GRANTs e dados de exemplo (Seção 6.1)
├── docs/
│   ├── prd.md
│   ├── design-tokens.md
│   ├── architecture.md
│   └── checklist.md
├── package.json             # Scripts raiz (start, test, lint, e2e)
└── README.md
Organização interna — apps/web/src/app/
apps/web/src/app/
├── core/                              # ProvidedIn: 'root' — singleton app-wide
│   ├── services/                      # Data Services (RideService, AuthService, NotificationService, EnderecoService → ViaCEP)
│   ├── guards/                        # Functional Route Guards (authGuard, confirmarDescarteGuard)
│   ├── resolvers/                     # Functional Resolvers (rideOfferResolver: busca a oferta antes de abrir a tela)
│   ├── interceptors/                  # Functional HTTP Interceptors (authInterceptor, errorInterceptor)
│   ├── config/                        # Constantes de configuração (API_URL, VIACEP_URL, PONTO_NA_FACULDADE)
│   └── models/                        # Interfaces/Types compartilhados (User, RideOffer, RideRequest, Notification, etc.)
├── shared/                            # Componentes burros (dumb), Pipes, Diretivas
│   ├── components/                    # Shell (casca: rota pai), Header, Footer; Button, Card, Input, Modal, Toast, Spinner, Badge...
│   ├── pipes/                         # dateBr, currencyBr, statusLabel, truncate...
│   └── directives/                    # autofocus, clickOutside, mask...
└── features/                          # Uma pasta por domínio de negócio (lazy loaded)
    ├── auth/                          # Login, callback, registro veículo
    ├── inicio/                        # Tela Início pós-login (protegida pelo authGuard)
    ├── nao-encontrada/                # Página não encontrada (endereço desconhecido ou oferta inexistente)
    ├── driver/                        # Criar, ver detalhes, editar e excluir oferta; gestão solicitações, minhas caronas (motorista)
    ├── passenger/                     # Buscar caronas, detalhe oferta, solicitação, minhas caronas (passageiro)
    ├── notifications/                 # Sino / central de notificações
    └── shared/                        # Feature-level shared (ex.: ride-card usado por driver + passenger)
Regra de dependência (estrita)
features/*  →  pode importar  core/*  e  shared/*
shared/*    →  NÃO importa  core/*  nem  features/*
core/*      →  NÃO importa  features/*  nem  shared/*
5. Glossário Técnico — PRD (PT) → Entidades (EN)
Termo (PRD)	Entidade (EN)	Atributos Principais
Comunidade UTFPR / Usuário autenticado	User	id, name, email, utfappsId, avatarUrl?
Motorista	Driver (extends User)	userId, vehicleId, rating?, totalRides?
Carona (passageiro)	Passenger (extends User)	userId, preferredNeighborhood?
Veículo	Vehicle	id, driverId, plate, model, color, seats, isActive
Ida / Volta	RideDirection	enum: 'outbound' | 'return'
Ponto de referência	PickupPoint	id, neighborhoodId, label, cep? (8 dígitos, sem hífen; endereço consultado no ViaCEP), lat?, lng?, order
Endereço do ponto	Endereco	logradouro, bairro, localidade, uf (vindo do ViaCEP; não é persistido)
Bairro	Neighborhood	id, name (23 fixos), pickupPoints: PickupPoint[] (3 cada)
Oferta de carona	RideOffer	id, driverId, vehicleId (entra com a US14; a US01 grava sem ele), direction, neighborhoodId, pickupPointId, departureTime, totalSeats, availableSeats, status: 'draft' | 'available' | 'full' | 'cancelled' | 'completed', notes ('' quando vazio), createdAt
Solicitação	RideRequest	id, rideOfferId, passengerId, direction, status: 'pending' | 'accepted' | 'rejected' | 'cancelled_by_passenger' | 'cancelled_by_driver', requestedAt, respondedAt?
Match / Aceite	(estado de RideRequest)	status === 'accepted'
Cancelamento	(estado de RideRequest / RideOffer)	status === 'cancelled_by_*' + cancelledAt, cancelledBy
Link de confirmação	Supabase Auth (signInWithOtp; validado no retorno de /auth/callback)	o app não persiste token de link nem coleção magicLinks
Notificação (sino)	Notification	id, userId, type: 'new_request' | 'request_accepted' | 'request_rejected' | 'ride_cancelled' | 'ride_reminder', payload, read, createdAt


6. Diagrama ER (Mermaid)
```mermaid
erDiagram
    USER ||--o{ VEHICLE : owns
    USER ||--o{ RIDE_OFFER : creates
    USER ||--o{ RIDE_REQUEST : makes
    USER ||--o{ NOTIFICATION : receives
    USER {
        string id PK
        string name
        string email
        string utfappsId
        string avatarUrl
    }
    VEHICLE {
        string id PK
        string driverId FK
        string plate
        string model
        string color
        int seats
        boolean isActive
    }
    RIDE_OFFER ||--o{ RIDE_REQUEST : receives
    RIDE_OFFER {
        string id PK
        string driverId FK
        string vehicleId FK "entra com a US14"
        string direction
        string neighborhoodId FK
        string pickupPointId FK
        datetime departureTime
        int totalSeats
        int availableSeats
        string status
        string notes
        datetime createdAt
    }
    RIDE_REQUEST {
        string id PK
        string rideOfferId FK
        string passengerId FK
        string direction
        string status
        datetime requestedAt
        datetime respondedAt
    }
    NEIGHBORHOOD ||--o{ PICKUP_POINT : contains
    NEIGHBORHOOD {
        string id PK
        string name
    }
    PICKUP_POINT {
        string id PK
        string neighborhoodId FK
        string label
        string cep "opcional (US15)"
        float lat
        float lng
        int order
    }
    NOTIFICATION {
        string id PK
        string userId FK
        string type
        string payload
        boolean read
        datetime createdAt
    }
    RIDE_OFFER }|--|| NEIGHBORHOOD : belongs_to
    RIDE_OFFER }|--|| PICKUP_POINT : departs_from
    RIDE_REQUEST }|--|| USER : passenger
```
6.1 Tabelas no Supabase e regras por linha (RLS) — Atividade 15
Só as tabelas que o app já usa existem no banco; as demais entidades do ER acima entram com as histórias delas. O SQL fica em supabase/schema.sql (raiz do repositório). Toda tabela nasce com o RLS ligado.
```mermaid
erDiagram
    AUTH_USERS ||--o{ RIDE_OFFERS : "dono (driver_id)"
    NEIGHBORHOODS ||--o{ PICKUP_POINTS : contains
    PICKUP_POINTS ||--o{ RIDE_OFFERS : departs_from
    NEIGHBORHOODS ||--o{ RIDE_OFFERS : belongs_to
    AUTH_USERS {
        uuid id PK "conta do Supabase Auth"
    }
    NEIGHBORHOODS {
        text id PK
        text name
    }
    PICKUP_POINTS {
        text id PK
        text neighborhood_id FK
        text label
        int sort_order "order do app (order é reservado no SQL e na REST)"
        text cep "8 dígitos, opcional (US15)"
    }
    RIDE_OFFERS {
        uuid id PK
        uuid driver_id FK "DONO: auth.uid() de quem criou"
        text driver_email "e-mail de quem criou (a tela mostra o motorista)"
        text direction "outbound | return"
        text neighborhood_id FK
        text pickup_point_id FK "ponto do mesmo bairro"
        timestamptz departure_time
        int total_seats "1 a 4"
        int available_seats "0 a total_seats"
        text status "available, full, cancelled, completed, draft"
        text notes "até 200 caracteres"
        timestamptz created_at
    }
```
Regras, em português (decisão da equipe; o PRD não fixa):
Tabela	Dono	Ler	Criar	Atualizar	Apagar
neighborhoods	nenhum (dado de referência)	quem entrou no app	ninguém pelo app (só pelo SQL/painel)	ninguém pelo app	ninguém pelo app
pickup_points	nenhum (dado de referência)	quem entrou no app	ninguém pelo app	ninguém pelo app	ninguém pelo app
ride_offers	driver_id	quem entrou no app vê todas as ofertas (a busca da US02 precisa)	quem entrou, e só em nome próprio (driver_id = a própria conta e driver_email = o e-mail da própria sessão)	só o motorista dono da oferta, só enquanto o horário não passou, e sem trocá-la de dono nem de e-mail	só o motorista dono da oferta, e só enquanto o horário não passou
Sem login ninguém lê nada: um pedido sem token devolve lista vazia.
driver_email existe para a tela mostrar o motorista sem mudar: o cartão da busca (US02) mostra o e-mail, e o RideOfferService entrega driver_email no campo driverId do modelo. O dono, para o RLS, continua sendo o driver_id (uuid).
GRANTs: anon só tem select (sem política, o RLS devolve []); authenticated lê bairros e pontos e tem as quatro operações em ride_offers, limitadas ao dono pelo RLS. Sem GRANT, a REST responde 42501 antes do RLS.
O banco também confere as regras da US01 (a fechadura, além da placa na tela): total_seats de 1 a 4, available_seats entre 0 e total_seats, notes com até 200 caracteres, direction e status só com os valores do glossário, e o ponto precisa pertencer ao bairro da oferta. "Horário no futuro" continua na tela (um CHECK com now() não é confiável no Postgres). Já para atualizar e apagar, a política de RLS confere departure_time > now() no USING (US17, RN16): a política é avaliada a cada pedido, então o now() vale ali. Um PATCH ou DELETE recusado pelo RLS não dá erro: o PostgREST devolve [] (nenhuma linha), e o RideOfferService transforma isso em OfertaNaoAlteradaError.
7. Padrões Estruturais Cobrados pelos IDs (do checklist.md)
ID	Padrão Declarado
ID4	Standalone Components — todos os componentes são standalone; nenhum NgModule no projeto. Bootstrap via bootstrapApplication() com provideRouter(), provideHttpClient(), provideAnimations().
ID5	Framework CSS: Tailwind CSS v4 — abordagem utility-first. Os tokens de docs/design-tokens.md devem ser declarados no CSS global usando a configuração CSS-first do Tailwind v4 (@theme), sem duplicar valores em componentes. A integração Angular usa tailwindcss, @tailwindcss/postcss e postcss, com o plugin @tailwindcss/postcss na configuração PostCSS e @import "tailwindcss" em apps/web/src/styles.css. Não criar tailwind.config.js nem usar as diretivas antigas @tailwind base/components/utilities. Classes utilitárias são aplicadas nos templates Angular; componentes visuais realmente reutilizáveis ficam em shared/components/. Bootstrap 5 e variáveis --bs-* não fazem parte da stack.
ID6	Control Flow @if / @switch — obrigatório para exibição condicional. Ex.: if (rideOffer().status === 'available') { ... } @else if (...) { ... } @else { ... }
ID7	Control Flow @for com track — obrigatório para listas. Ex.: @for (offer of rideOffers(); track offer.id) { <app-ride-card [offer]="offer" /> }
ID8	Pipes — nativos (date, uppercase) + customizados em shared/pipes/: dateBr (dd/MM/yyyy HH:mm), statusLabel (traduz enum para PT), truncate (limita chars), seatBadge (cor por disponibilidade).
ID9	Deferrable Views @defer — componentes pesados (mapas, charts, editor rico) carregados sob demanda: @defer (on viewport) { <app-map /> } @placeholder { <app-spinner /> } @loading (minimum 500ms) { <app-skeleton /> }
ID10	One-way Binding + Signals — interpolação {{ rideOffer().departureTime | dateBr }}, property binding [disabled]="rideOffer().availableSeats() === 0". Estado sempre via signal() / computed().
ID11	Event Binding — (click)="onRequestRide(offer.id())", (submit)="form.ngSubmit.emit($event)". Handlers atualizam Signals, não propriedades de classe.
ID12	Two-way Binding com model() — formulários reativos usam model() para sincronização bidirecional: departureTime = model<Date>(new Date()) no componente; <input [model]="departureTime" (modelChange)="departureTime.set($event)" />
ID13	Effects effect() — side effects reativos: effect(() => { if (authService.accessToken()) router.navigate(['/home']); }), effect(() => { localStorage.setItem('theme', themeSignal()); }). Sempre com allowSignalWrites se necessário.
ID14	input() / output() tipados — comunicação pai↔filho: @Component({...}) export class RideCard { offer = input.required<RideOffer>(); request = output<RideRequest>(); }
ID15	Services com inject() — comunicação entre componentes não-hierárquicos: private rideService = inject(RideService); em core/services/. Services são providedIn: 'root'.
ID16	Roteamento funcional provideRouter() + withComponentInputBinding() — rotas em app.routes.ts: export const routes: Routes = [...]; bootstrap: provideRouter(routes, withComponentInputBinding()). Parâmetros da URL viram input() no componente destino.
ID17	Consumo de parâmetros via input() — no componente: rideId = input.required<string>(); — o router popula automaticamente via withComponentInputBinding().
ID18	Rotas aninhadas (child routes) — a casca Shell (shared/components/shell/, com Header, <main><router-outlet /></main> e Footer) é a rota pai em app.routes.ts: { path: '', component: Shell, children: [...] }; as telas são filhas, carregadas com loadComponent: () => import('./features/passenger/ride-search/ride-search').then(m => m.RideSearch). O template do App fica só com <router-outlet />.
ID19	Functional Guards + Resolvers — authGuard: CanActivateFn aguarda a restauração inicial da sessão pelo AuthService (supabase-js) antes de decidir: com sessão válida libera a rota; sem sessão, redireciona para /entrar e exige novo link (US13). Ligado na rota com canActivate: [authGuard]. Guard de saída: confirmarDescarteGuard: CanDeactivateFn<PodeSair> = (tela) => tela.podeSair() || window.confirm(...) — ligado com canDeactivate: [confirmarDescarteGuard]; PodeSair mora em core/guards/ para o guard não importar features/. A tela pode declarar mensagemDeDescarte? (PodeSair) e o guard usa tela.mensagemDeDescarte ?? MENSAGEM_DE_DESCARTE (a edição da US17 pergunta "Descartar as alterações?"). Resolver: rideOfferResolver: ResolveFn<RideOfferDetalhada> em core/resolvers/ busca a oferta por RideOfferService.buscarPorId(route.paramMap id); sem oferta, devolve new RedirectCommand(router.parseUrl('/pagina-nao-encontrada')). Ligado com resolve: { oferta: rideOfferResolver } em ofertas/:id e ofertas/:id/editar; a chave vira o input oferta da tela pelo withComponentInputBinding().
ID20	Requisições GET assíncronas a uma API pública — EnderecoService.buscarPorCep(cep) faz this.http.get(`${VIACEP_URL}/${cep}/json/`) no ViaCEP e devolve Observable<Endereco | null> ({ "erro": "true" } vira null); a tela de detalhes da oferta o consome com toSignal(toObservable(oferta).pipe(switchMap(...))), com startWith (carregando) e catchError (indisponível) dentro do switchMap.
ID21	Auth por link com Supabase Auth — AuthService encapsula @supabase/supabase-js: signInWithOtp({ email, options: { emailRedirectTo } }), retorno pelo link, getSession(), onAuthStateChange() e estado via signals (autenticado(), accessToken()). Sem senha e sem cadastro manual: "Criar conta" é o primeiro acesso pelo link. Somente @alunos.utfpr.edu.br; link válido por 1 hora; expirado/inválido bloqueia e permite pedir outro; falha de rede informa o erro e permite tentar de novo. Sessão expirada em rota protegida exige novo link (US13). Token enviado pelo interceptor só à API_URL e só com sessão ativa.
ID22	CRUD no BaaS — os Services expõem criar, buscar/listar, atualizar e apagar mapeando para a API REST do Supabase via HttpClient: GET /rest/v1/<tabela>?select=... (com filtros eq.), POST (Prefer: return=representation), PATCH ?id=eq.<id> e DELETE ?id=eq.<id>. O supabase-js não é usado para dados (Seção 2.1). Desde a #47, API_URL é <url do projeto>/rest/v1 e o json-server saiu do repositório.
ID23	Functional Interceptors — authInterceptor: só para requisições a API_URL (<projeto>/rest/v1): na ida, setHeaders { apikey: <chave publicável>, Authorization: Bearer <token> (só com sessão) }; na volta, catchError centraliza os erros: 401 leva a /entrar (router.navigateByUrl) e status 0 vira FalhaDeRedeError (mensagem compreensível na tela). O ViaCEP e outros serviços passam sem cabeçalho nem tratamento. As chamadas do supabase-js (login) não passam pelo HttpClient: a falha de envio do link é tratada no AuthService (US12 CA6).
ID24	Formulários Reativos + Validação — FormBuilder + Validators + model() binding. Botão submit: [disabled]="form.invalid || enviando()" (enviando é o signal do envio em andamento; a mensagem só aparece depois de tocar, por isso o formulário intocado não precisa de form.pristine). Mensagens de erro via @if (control.invalid && control.touched) { @for (err of control.errors | keyvalue; track err.key) { {{ errorMessages[err.key] }} } }
ID25	toSignal() / toObservable() — ponte RxJS ↔ Signals: offersSignal = toSignal(this.http.get<Offer[]>('/offers'), { initialValue: [] }); — obs$ = toObservable(someSignal);
ID26	Gitflow — branches main (produção) e develop (integração). Features em feature/* a partir de develop, PR para develop. Release/hotfix conforme Gitflow padrão.
ID28	Build + Deploy — ng build --configuration production → output em dist/apps/web. Deploy automático Vercel/Render conectado à main. URL e chave publicável do Supabase ficam em apps/web/src/environments/ (versionáveis, Seção 2.2); nenhuma chave secreta sb_secret_ no repositório, no build ou no bundle front-end.
ID29–ID33	IA-Assisted SDD — Issues no GitHub Projects (Kanban). PRD → Architecture (this doc) → Specs por história → Implementação TDD (testes primeiro). MCP Context7 + Angular Skills ativos. Revisor técnico valida IA.


8. Contrato dos Dados
Fase	Onde Mora	Formato
MVP (Entrega 2)	apps/api/db.json	JSON estruturado espelhando o ER acima (arrays por entidade: users, vehicles, rideOffers, rideRequests, neighborhoods, pickupPoints, notifications). A sessão do aluno é mantida pelo supabase-js e encapsulada no AuthService (US16, #46); não há mais a chave munte.sessao nem a coleção magicLinks. O último filtro da busca fica no localStorage deste navegador (chave munte.filtroBusca, { direction, neighborhoodId }), e não na conta do aluno. rideOffers nasce vazia (o json-server só cria a rota para chaves existentes); neighborhoods e pickupPoints têm dados de exemplo até a #35 (os pickupPoints com CEPs reais de Curitiba, conferidos no ViaCEP)
Atividade 15	Supabase Postgres (API REST)	Tabelas neighborhoods, pickup_points e ride_offers (Seção 6.1, supabase/schema.sql); os services traduzem snake_case para o camelCase dos modelos; o apps/api/db.json foi removido (#47). A sessão é do supabase-js; o último filtro da busca continua no localStorage (munte.filtroBusca)
Entrega 3	Supabase (Postgres)	Tabelas relacionais com FKs, RLS (Row Level Security) por user_id, triggers para availableSeats decrement, Realtime subscriptions em ride_requests e notifications — migração da fonte de dados, sem mudar componentes, rotas, guards ou interceptors por causa dela


Regra imutável (fonte de dados): A troca json-server → Postgres/Supabase atinge apenas os Services em core/services/. Componentes, rotas, guards e interceptors não mudam por causa dessa troca.
Regra do login (Supabase Auth): a autenticação não é fonte de dados — a migração para o Supabase Auth altera AuthService, as telas de login/callback (features/auth/), o authGuard e o authInterceptor, agora na Atividade 14, sem migrar os dados do app.
9. Garantia do Setup (Passo 0 do /utf-setup)
Este documento declara explicitamente as cinco coisas que o setup exige:
1. ✅ Framework frontend: Angular 20+ standalone + Signals + sintaxe moderna + padrões listados na Seção 1
2. ✅ Fonte de dados por fase: json-server (apps/api/db.json) no MVP → Supabase Postgres desde a Atividade 15 (#47), pela API REST com RLS (Seções 2, 2.1 e 6.1); Supabase Auth para contas e sessão (Seções 2.1 e 2.2)
3. ✅ Estrutura de pastas: Monorepo apps/web + apps/api + organização core/shared/features com regra de dependência (Seção 4)
4. ✅ Como rodar testes: Vitest (npm run test/`test:ci`), Playwright (npm run e2e/`e2e:ci`), Lint/Format (Seção 3)
5. ✅ Framework CSS: Tailwind CSS v4 integrado ao Angular, com tokens definidos em docs/design-tokens.md (Seção 7, ID5)
10. Histórico
Data	Versão	O que mudou
2026-10-11	1.0.0	Versão inicial via /utf-architecture — todas as decisões da Fase 0 registradas
2026-11-19	1.1.0	Substituição do Bootstrap 5 por Tailwind CSS v4; correção da formatação Markdown e explicitação da integração com Angular
2026-11-20	1.1.1	Remoção do campo role de User (glossário e diagrama ER), pois o PRD 1.3.0 restringe o app a alunos de graduação
2026-11-22	1.2.0	US12 (#8): coleção magicLinks (glossário, ER e Seção 8), pasta features/inicio/ (Seção 4); ID21 passa a @alunos.utfpr.edu.br; ID19 corrigido para canActivate (withGuards não existe na API do Angular)
2026-11-25	1.3.0	US01 (#3): RideOffer sem vehicleId até a US14 e notes '' quando vazio (glossário); pasta core/config/ e confirmarDescarteGuard (Seção 4, ID19); ID24 alinhado ao botão [disabled]="form.invalid || enviando()"; rideOffers vazia e bairros de exemplo (#35) na Seção 8
2026-11-29	1.4.0	US02 (#4): casca Shell em shared/components/ (Seção 4); ID18 alinhado ao Shell como rota pai, em vez do loadChildren de exemplo; chave munte.filtroBusca no localStorage (Seção 8)
2026-11-29	1.5.0	US15 (#39): PickupPoint.cep? e Endereco (glossário e ER); EnderecoService e VIACEP_URL (Seção 4); ViaCEP como API pública (Seção 2); ID20 alinhado ao EnderecoService; CEPs de exemplo nos pickupPoints (Seção 8)
2026-11-30	1.6.0	Atividade 14 (Supabase Auth): @supabase/supabase-js na Seção 1; Supabase Auth entra na Seção 2 com 2.1 (sessão, guard, interceptor) e 2.2 (URL/chave publicável em environments; sb_secret_ fora do repo e do front); ID13, ID19, ID21, ID22, ID23 e ID28 alinhados (token só na API_URL, nunca no ViaCEP; guard espera a sessão); regras de migração de dados x login separadas nas Seções 2 e 8; magicLinks e munte.sessao marcados como provisórios; pendências: SMTP próprio e restrição de domínio no Supabase
2026-11-30	1.7.0	US16 (#46): Supabase Auth implementado; removidos MagicLink (glossário e ER), coleção magicLinks e munte.sessao (Seção 8); sessão mantida pelo supabase-js e encapsulada no AuthService
2026-12-01	1.8.0	Atividade 15, passo 1: decisão de usar HttpClient direto na REST do Supabase para os dados, com o supabase-js só no login (Seção 2.1); tabelas neighborhoods, pickup_points e ride_offers, dono e regras por linha em português (Seção 6.1); supabase/schema.sql; ID22 alinhado à REST
2026-12-01	1.9.0	Atividade 15, passo 3 (#47): services de dados na REST do Supabase (API_URL = <projeto>/rest/v1); authInterceptor põe apikey e token só no Supabase e trata 401 (vai para /entrar) e status 0 (FalhaDeRedeError); driver_email em ride_offers para a tela mostrar o motorista; json-server, db.json e o script api removidos (Seções 2, 3, 4, 6.1, 8 e 9; ID22 e ID23)
2026-12-03	1.10.0	US17 (#56): pastas core/resolvers/ e features/nao-encontrada/ (Seção 4); RLS de UPDATE e DELETE em ride_offers exige departure_time > now(), e [] vira OfertaNaoAlteradaError (Seção 6.1); ID19 com o rideOfferResolver real (RedirectCommand para a página não encontrada) e o mensagemDeDescarte opcional do PodeSair


Próximo passo: /utf-setup — o aluno lê fora do chat; o commit é dele.


Antes de commitar, rode /utf-tutor architecture — ele explica standalone, injeção de dependência, signals e o modelo de dados do BaaS em cima das suas escolhas, não em exemplo genérico.