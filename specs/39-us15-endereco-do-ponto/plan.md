# Plano — Issue #39

## Decisões técnicas

**Dados (json-server + ViaCEP)**
- `PickupPoint` (`core/models/neighborhood.ts`) ganha `cep?: string`, com 8 dígitos e sem hífen. Os 9 pontos de exemplo do `apps/api/db.json` recebem CEPs reais de Curitiba, já conferidos no ViaCEP (`// TODO #35` no comentário do modelo). Nenhuma outra coleção muda.
- Modelo novo `Endereco` em `core/models/endereco.ts`, com `logradouro`, `bairro`, `localidade` e `uf`. São os campos do ViaCEP que a tela usa.
- `VIACEP_URL = 'https://viacep.com.br/ws'` em `core/config/api.config.ts`, ao lado do `API_URL`.
- `EnderecoService` (`core/services/endereco.service.ts`, `providedIn: 'root'`) expõe `buscarPorCep(cep): Observable<Endereco | null>`:
  - faz `GET ${VIACEP_URL}/<cep>/json/` com o `HttpClient` (ID20);
  - quando o CEP não existe, o ViaCEP responde `{ "erro": "true" }`, e o service devolve `null` (CA3);
  - os erros de rede ou HTTP seguem como estão: pelo CA2, qualquer falha dá o mesmo aviso, então a tela não precisa distinguir a falha de rede (o operador `converterFalhaDeRede()` é da US02 e ainda não está na `develop`; ajuste feito depois da Tarefa 1).

  A tela não conhece a URL nem o formato do ViaCEP (Data Layer Rule).

**Tela (`features/driver/ride-offer-detail/`)**
- O endereço é um signal com 4 estados:
  - `{ estado: 'sem-cep' }` (CA5);
  - `{ estado: 'carregando' }` (CA4);
  - `{ estado: 'ok', endereco }` (CA1);
  - `{ estado: 'indisponivel' }` (CA2 e CA3).
- Ele nasce de `toSignal(toObservable(this.oferta).pipe(switchMap(...)))` (ID25).
- Dentro do `switchMap`, sem CEP o fluxo devolve `of({ estado: 'sem-cep' })`, sem consultar o ViaCEP. Com CEP, a consulta começa por `startWith({ estado: 'carregando' })`. O `catchError` também fica dentro do `switchMap` e transforma qualquer falha em `indisponivel`.
- No template, a linha "Endereço" fica logo abaixo de "Ponto" e só aparece quando o ponto tem CEP. O formato é `{{ logradouro }} — {{ bairro }}, {{ localidade }}/{{ uf }}`, com "Carregando endereço…" e "Endereço indisponível." nos outros estados. O restante dos detalhes nunca espera pelo endereço.

**Documentação a atualizar no fechamento**
- `docs/architecture.md`:
  - glossário e ER: `PickupPoint.cep?`;
  - Seção 4: `EnderecoService` e `VIACEP_URL`;
  - ID20: alinhar ao `EnderecoService` com o ViaCEP;
  - Seção 8: os CEPs de exemplo nos `pickupPoints` e a API pública do ViaCEP.

## Tarefas

- [x] **Tarefa 1 — mostrar o endereço do ponto nos detalhes da oferta**
  - Cobre: CA1
  - Teste primeiro:
    - `endereco.service.spec.ts` prova que `buscarPorCep('80010010')` faz `GET https://viacep.com.br/ws/80010010/json/` e devolve logradouro, bairro, localidade e uf.
    - `ride-offer-detail.spec.ts` prova que, com o ponto tendo CEP e o `EnderecoService` respondendo, a linha "Endereço" mostra "Rua Marechal Deodoro — Centro, Curitiba/PR" logo abaixo de "Ponto".
    - Falha antes porque não há service nem linha de endereço.
  - Arquivos previstos: `core/models/{endereco.ts,neighborhood.ts}`, `core/config/api.config.ts`, `core/services/endereco.service.{ts,spec.ts}`, `features/driver/ride-offer-detail/ride-offer-detail.{ts,html,spec.ts}`, `apps/api/db.json`

- [ ] **Tarefa 2 — avisar "Endereço indisponível." quando o ViaCEP falha ou não conhece o CEP**
  - Cobre: CA2, CA3
  - Teste primeiro:
    - `endereco.service.spec.ts` prova que `{ "erro": "true" }` vira `null`, e que a falha do servidor chega como erro.
    - `ride-offer-detail.spec.ts` prova que, com o service falhando ou devolvendo `null`, aparece "Endereço indisponível." e o restante dos detalhes continua na tela.
    - Falha antes porque a falha não é tratada.
  - Arquivos previstos: `core/services/endereco.service.{ts,spec.ts}`, `features/driver/ride-offer-detail/ride-offer-detail.{ts,html,spec.ts}`

- [ ] **Tarefa 3 — mostrar "Carregando endereço…" enquanto o ViaCEP não responde**
  - Cobre: CA4
  - Teste primeiro: `ride-offer-detail.spec.ts` prova duas coisas:
    - com a consulta pendente (um `Subject`), aparece "Carregando endereço…" e os outros detalhes já estão na tela;
    - quando a resposta chega, o aviso dá lugar ao endereço.

    Falha antes porque a espera não tem estado próprio.
  - Arquivos previstos: `features/driver/ride-offer-detail/ride-offer-detail.{ts,html,spec.ts}`

- [ ] **Tarefa 4 — esconder o endereço quando o ponto não tem CEP**
  - Cobre: CA5
  - Teste primeiro: `ride-offer-detail.spec.ts` prova que, com o ponto sem `cep`, a linha "Endereço" não aparece e `buscarPorCep` não é chamado. Falha antes porque a tela consulta o ViaCEP mesmo sem CEP.
  - Arquivos previstos: `features/driver/ride-offer-detail/ride-offer-detail.{ts,html,spec.ts}`

## Critérios sem tarefa

