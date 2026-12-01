import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../config/api.config';
import { NovaRideOffer, RideOffer, RideOfferDetalhada } from '../models/ride-offer';
import { AuthService, FalhaDeRedeError } from './auth.service';
import { RideOfferService } from './ride-offer.service';

const OFERTA: RideOfferDetalhada = {
  id: '7',
  driverId: 'fulano@alunos.utfpr.edu.br',
  direction: 'outbound',
  neighborhoodId: '1',
  pickupPointId: '2',
  departureTime: '2026-12-01T10:30:00.000Z',
  totalSeats: 3,
  availableSeats: 3,
  status: 'available',
  notes: 'Espero 5 minutos',
  createdAt: '2026-11-24T12:00:00.000Z',
  neighborhood: { id: '1', name: 'Centro' },
  pickupPoint: { id: '2', neighborhoodId: '1', label: 'Igreja matriz', order: 2 },
};

describe('RideOfferService.buscarPorId', () => {
  let service: RideOfferService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RideOfferService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('CA2: busca a oferta já com o bairro e o ponto em GET /rideOffers/:id?_expand=neighborhood&_expand=pickupPoint', async () => {
    const resultado = firstValueFrom(service.buscarPorId('7'));

    const req = http.expectOne((r) => r.url === `${API_URL}/rideOffers/7`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.getAll('_expand')).toEqual(['neighborhood', 'pickupPoint']);
    req.flush(OFERTA);

    expect(await resultado).toEqual(OFERTA);
  });

  it('CA14: oferta inexistente (404) vira null', async () => {
    const resultado = firstValueFrom(service.buscarPorId('999'));

    http
      .expectOne((r) => r.url === `${API_URL}/rideOffers/999`)
      .flush({}, { status: 404, statusText: 'Not Found' });

    expect(await resultado).toBeNull();
  });

  it('CA14: erro que não é 404 (500) não vira null e propaga como está', async () => {
    const resultado = firstValueFrom(service.buscarPorId('7'));

    http
      .expectOne((r) => r.url === `${API_URL}/rideOffers/7`)
      .flush({}, { status: 500, statusText: 'Server Error' });

    await expect(resultado).rejects.toMatchObject({ status: 500 });
  });
});

describe('RideOfferService.buscar', () => {
  // Relógio parado: o "horário que ainda não passou" é comparado com este instante.
  const agora = new Date('2026-11-29T12:00:00.000Z');

  function oferta(id: string, departureTime: string): RideOffer {
    return {
      id,
      driverId: 'fulano@alunos.utfpr.edu.br',
      direction: 'return',
      neighborhoodId: '2',
      pickupPointId: '5',
      departureTime,
      totalSeats: 3,
      availableSeats: 2,
      status: 'available',
      notes: '',
      createdAt: '2026-11-24T12:00:00.000Z',
    };
  }

  let service: RideOfferService;
  let http: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(agora);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RideOfferService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  it('CA1/CA5: faz GET /rideOffers com o sentido, o bairro, só "Disponível" e em ordem de horário', async () => {
    const futura = oferta('8', '2026-12-01T21:00:00.000Z');
    const resultado = firstValueFrom(service.buscar({ direction: 'return', neighborhoodId: '2' }));

    const req = http.expectOne((r) => r.url === `${API_URL}/rideOffers`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('direction')).toBe('return');
    expect(req.request.params.get('neighborhoodId')).toBe('2');
    expect(req.request.params.get('status')).toBe('available');
    expect(req.request.params.get('_sort')).toBe('departureTime');
    expect(req.request.params.get('_order')).toBe('asc');
    req.flush([futura]);

    expect(await resultado).toEqual([futura]);
  });

  it('CA1: oferta de horário que já passou (ou que é agora) não volta; as futuras ficam, na ordem do servidor', async () => {
    const passada = oferta('1', '2026-11-29T11:59:00.000Z');
    const agoraMesmo = oferta('2', '2026-11-29T12:00:00.000Z');
    const umMinutoDepois = oferta('3', '2026-11-29T12:01:00.000Z');
    const amanha = oferta('4', '2026-11-30T10:00:00.000Z');
    const resultado = firstValueFrom(service.buscar({ direction: 'return', neighborhoodId: '2' }));

    http
      .expectOne((r) => r.url === `${API_URL}/rideOffers`)
      .flush([passada, agoraMesmo, umMinutoDepois, amanha]);

    expect(await resultado).toEqual([umMinutoDepois, amanha]);
  });

  it('CA8: sem resposta do servidor (status 0) no GET /rideOffers vira FalhaDeRedeError', async () => {
    const resultado = firstValueFrom(service.buscar({ direction: 'return', neighborhoodId: '2' }));

    http.expectOne((r) => r.url === `${API_URL}/rideOffers`).error(new ProgressEvent('error'));

    await expect(resultado).rejects.toBeInstanceOf(FalhaDeRedeError);
  });

  it('CA8: resposta de erro do servidor (500) não vira FalhaDeRedeError e propaga como está', async () => {
    const resultado = firstValueFrom(service.buscar({ direction: 'return', neighborhoodId: '2' }));

    http
      .expectOne((r) => r.url === `${API_URL}/rideOffers`)
      .flush(null, { status: 500, statusText: 'Internal Server Error' });

    const erro: unknown = await resultado.catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(HttpErrorResponse);
    expect(erro).not.toBeInstanceOf(FalhaDeRedeError);
    expect((erro as HttpErrorResponse).status).toBe(500);
  });
});

describe('RideOfferService.criar', () => {
  // Relógio parado: o createdAt é o instante da publicação.
  const agora = new Date('2026-11-24T15:45:10.123Z');

  const NOVA: NovaRideOffer = {
    direction: 'return',
    neighborhoodId: '2',
    pickupPointId: '5',
    departureTime: '2026-12-01T21:00:00.000Z',
    totalSeats: 3,
    notes: 'Espero 5 minutos',
  };

  let service: RideOfferService;
  let http: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(agora);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: AuthService,
          useValue: { sessao: signal({ email: 'motorista@alunos.utfpr.edu.br' }) },
        },
      ],
    });
    service = TestBed.inject(RideOfferService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  it('CA1/CA2: faz POST /rideOffers com o e-mail da sessão real do Supabase Auth como driverId, "Disponível", vagas disponíveis = vagas, as observações e createdAt', async () => {
    const resultado = firstValueFrom(service.criar(NOVA));

    const req = http.expectOne(`${API_URL}/rideOffers`);
    expect(req.request.method).toBe('POST');
    // Sem id: quem dá o id é o json-server.
    expect(req.request.body).toStrictEqual({
      driverId: 'motorista@alunos.utfpr.edu.br',
      direction: 'return',
      neighborhoodId: '2',
      pickupPointId: '5',
      departureTime: '2026-12-01T21:00:00.000Z',
      totalSeats: 3,
      availableSeats: 3,
      status: 'available',
      notes: 'Espero 5 minutos',
      createdAt: '2026-11-24T15:45:10.123Z',
    });

    const criada: RideOffer = { id: '42', ...req.request.body };
    req.flush(criada);

    expect(await resultado).toEqual(criada);
  });

  it('CA11: sem resposta do servidor (status 0) no POST /rideOffers vira FalhaDeRedeError', async () => {
    const resultado = firstValueFrom(service.criar(NOVA));

    http.expectOne(`${API_URL}/rideOffers`).error(new ProgressEvent('error'));

    await expect(resultado).rejects.toBeInstanceOf(FalhaDeRedeError);
  });

  it('CA11: resposta de erro do servidor (500) não vira FalhaDeRedeError e propaga como está', async () => {
    const resultado = firstValueFrom(service.criar(NOVA));

    http
      .expectOne(`${API_URL}/rideOffers`)
      .flush(null, { status: 500, statusText: 'Internal Server Error' });

    const erro: unknown = await resultado.catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(HttpErrorResponse);
    expect(erro).not.toBeInstanceOf(FalhaDeRedeError);
    expect((erro as HttpErrorResponse).status).toBe(500);
  });
});
