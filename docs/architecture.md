🏗️ Architecture Decision Record (ADR) — Caronas UTFPR
Projeto: Caronas UTFPR

Versão: 1.1.1 · remoção do campo role (escopo restrito a alunos)

Última atualização: 2026-11-20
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


2. Fonte de Dados — Por Fase
Fase	Tecnologia	Localização	Observação
MVP (Entrega 2)	json-server	apps/api/db.json	API fake local na porta 3001
Todas as fases	ViaCEP (API pública)	https://viacep.com.br/ws/<cep>/json/	Só leitura: endereço do ponto de encontro pelo CEP (US15, ID20), pelo EnderecoService
Entrega 3	Supabase (BaaS)	Cloud (projeto Supabase da equipe)	Auth JWT + Postgres real + Realtime


Regra de migração: A troca de json-server → Supabase atinge apenas os Services em apps/web/src/app/core/services/. Componentes, guards, interceptors não mudam.
3. Testes — Ferramentas e Comandos
Camada	Ferramenta	Comando (em apps/web)
Unit / Integration	Vitest + @angular/testing + @testing-library/angular	npm run test (watch) / npm run test:ci (CI + coverage)
E2E	Playwright	npm run e2e (UI) / npm run e2e:ci (headless CI)
Lint / Format	ESLint + @angular-eslint + Prettier	npm run lint / npm run format


Scripts raiz (package.json na raiz do repo):
{
  "scripts": {
    "api": "json-server --watch apps/api/db.json --port 3001",
    "dev": "concurrently \"npm run api\" \"npm run start --prefix apps/web\"",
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
│   └── api/                 # Vazia — reservada para API real futura
│       └── db.json          # json-server MVP (Entrega 2)
├── docs/
│   ├── prd.md
│   ├── design-tokens.md
│   ├── architecture.md
│   └── checklist.md
├── package.json             # Scripts raiz (concurrently api + web)
└── README.md
Organização interna — apps/web/src/app/
apps/web/src/app/
├── core/                              # ProvidedIn: 'root' — singleton app-wide
│   ├── services/                      # Data Services (RideService, AuthService, NotificationService, EnderecoService → ViaCEP)
│   ├── guards/                        # Functional Route Guards (authGuard, confirmarDescarteGuard)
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
    ├── driver/                        # Criar oferta, gestão solicitações, minhas caronas (motorista)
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
Link de confirmação	MagicLink	id, email, token, expiresAt, usedAt (null enquanto não usado)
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
    MAGIC_LINK {
        string id PK
        string email
        string token
        datetime expiresAt
        datetime usedAt
    }
    RIDE_OFFER }|--|| NEIGHBORHOOD : belongs_to
    RIDE_OFFER }|--|| PICKUP_POINT : departs_from
    RIDE_REQUEST }|--|| USER : passenger
```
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
ID13	Effects effect() — side effects reativos: effect(() => { if (authService.token()) router.navigate(['/home']); }), effect(() => { localStorage.setItem('theme', themeSignal()); }). Sempre com allowSignalWrites se necessário.
ID14	input() / output() tipados — comunicação pai↔filho: @Component({...}) export class RideCard { offer = input.required<RideOffer>(); request = output<RideRequest>(); }
ID15	Services com inject() — comunicação entre componentes não-hierárquicos: private rideService = inject(RideService); em core/services/. Services são providedIn: 'root'.
ID16	Roteamento funcional provideRouter() + withComponentInputBinding() — rotas em app.routes.ts: export const routes: Routes = [...]; bootstrap: provideRouter(routes, withComponentInputBinding()). Parâmetros da URL viram input() no componente destino.
ID17	Consumo de parâmetros via input() — no componente: rideId = input.required<string>(); — o router popula automaticamente via withComponentInputBinding().
ID18	Rotas aninhadas (child routes) — a casca Shell (shared/components/shell/, com Header, <main><router-outlet /></main> e Footer) é a rota pai em app.routes.ts: { path: '', component: Shell, children: [...] }; as telas são filhas, carregadas com loadComponent: () => import('./features/passenger/ride-search/ride-search').then(m => m.RideSearch). O template do App fica só com <router-outlet />.
ID19	Functional Guards + Resolvers — authGuard: CanActivateFn = () => inject(AuthService).autenticado() ? true : inject(Router).createUrlTree(['/entrar']); — ligado na rota com canActivate: [authGuard]. Guard de saída: confirmarDescarteGuard: CanDeactivateFn<PodeSair> = (tela) => tela.podeSair() || window.confirm(...) — ligado com canDeactivate: [confirmarDescarteGuard]; PodeSair mora em core/guards/ para o guard não importar features/. Resolver: rideResolver = () => inject(RideService).getById(inject(ActivatedRoute).snapshot.params['id']);.
ID20	Requisições GET assíncronas a uma API pública — EnderecoService.buscarPorCep(cep) faz this.http.get(`${VIACEP_URL}/${cep}/json/`) no ViaCEP e devolve Observable<Endereco | null> ({ "erro": "true" } vira null); a tela de detalhes da oferta o consome com toSignal(toObservable(oferta).pipe(switchMap(...))), com startWith (carregando) e catchError (indisponível) dentro do switchMap.
ID21	Auth JWT com BaaS (Supabase) — AuthService encapsula supabase.auth: signInWithOtp({ email }) com link de confirmação, getSession(), onAuthStateChange(). Somente e-mails institucionais @alunos.utfpr.edu.br (PRD 1.3.0). Token no interceptor.
ID22	CRUD completo no BaaS — Services expõem create(), update(), delete(), getById(), list() mapeando para Supabase from('table').select/insert/update/delete.
ID23	Functional Interceptors — authInterceptor = (req, next) => { const token = inject(AuthService).accessToken(); return next(req.clone({ setHeaders: { Authorization: Bearer ${token}` } })); }`; errorInterceptor centraliza toast + log + retry policy.
ID24	Formulários Reativos + Validação — FormBuilder + Validators + model() binding. Botão submit: [disabled]="form.invalid || enviando()" (enviando é o signal do envio em andamento; a mensagem só aparece depois de tocar, por isso o formulário intocado não precisa de form.pristine). Mensagens de erro via @if (control.invalid && control.touched) { @for (err of control.errors | keyvalue; track err.key) { {{ errorMessages[err.key] }} } }
ID25	toSignal() / toObservable() — ponte RxJS ↔ Signals: offersSignal = toSignal(this.http.get<Offer[]>('/offers'), { initialValue: [] }); — obs$ = toObservable(someSignal);
ID26	Gitflow — branches main (produção) e develop (integração). Features em feature/* a partir de develop, PR para develop. Release/hotfix conforme Gitflow padrão.
ID28	Build + Deploy — ng build --configuration production → output em dist/apps/web. Deploy automático Vercel/Render conectado à main. Variáveis de ambiente (Supabase keys) no painel do provedor.
ID29–ID33	IA-Assisted SDD — Issues no GitHub Projects (Kanban). PRD → Architecture (this doc) → Specs por história → Implementação TDD (testes primeiro). MCP Context7 + Angular Skills ativos. Revisor técnico valida IA.


8. Contrato dos Dados
Fase	Onde Mora	Formato
MVP (Entrega 2)	apps/api/db.json	JSON estruturado espelhando o ER acima (arrays por entidade: users, vehicles, rideOffers, rideRequests, neighborhoods, pickupPoints, notifications, magicLinks). A sessão do aluno fica no localStorage (chave munte.sessao, { email }) até a Entrega 3 (#25). O último filtro da busca fica no localStorage deste navegador (chave munte.filtroBusca, { direction, neighborhoodId }), e não na conta do aluno. rideOffers nasce vazia (o json-server só cria a rota para chaves existentes); neighborhoods e pickupPoints têm dados de exemplo até a #35 (os pickupPoints com CEPs reais de Curitiba, conferidos no ViaCEP)
Entrega 3	Supabase (Postgres)	Tabelas relacionais com FKs, RLS (Row Level Security) por user_id, triggers para availableSeats decrement, Realtime subscriptions em ride_requests e notifications


Regra imutável: A troca de fonte de dados atinge apenas os Services em core/services/. O resto da aplicação (componentes, guards, interceptors, rotas) não sabe nem se importa de onde vêm os dados.
9. Garantia do Setup (Passo 0 do /utf-setup)
Este documento declara explicitamente as cinco coisas que o setup exige:
1. ✅ Framework frontend: Angular 20+ standalone + Signals + sintaxe moderna + padrões listados na Seção 1
2. ✅ Fonte de dados por fase: json-server (apps/api/db.json) no MVP → Supabase na Entrega 3 (Seção 2)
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


Próximo passo: /utf-setup — o aluno lê fora do chat; o commit é dele.


Antes de commitar, rode /utf-tutor architecture — ele explica standalone, injeção de dependência, signals e o modelo de dados do BaaS em cima das suas escolhas, não em exemplo genérico.