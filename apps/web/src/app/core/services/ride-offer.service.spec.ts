import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../config/api.config';
import {
  MudancaDaOferta,
  NovaRideOffer,
  RideOffer,
  RideOfferDetalhada,
} from '../models/ride-offer';
import { FalhaDeRedeError } from './auth.service';
import { OfertaNaoAlteradaError, RideOfferService } from './ride-offer.service';

const URL_OFERTAS = `${API_URL}/ride_offers`;

// Uma linha de ride_offers como o Supabase devolve (snake_case).
function linha(id: string, departureTime: string, extra: Record<string, unknown> = {}) {
  return {
    id,
    driver_id: '3f2a9c1e-0000-4000-8000-000000000001',
    driver_email: 'fulano@alunos.utfpr.edu.br',
    direction: 'return',
    neighborhood_id: '2',
    pickup_point_id: '5',
    departure_time: departureTime,
    total_seats: 3,
    available_seats: 2,
    status: 'available',
    notes: '',
    created_at: '2026-11-24T12:00:00+00:00',
    ...extra,
  };
}

// O mesmo, no modelo do app: driverId é o e-mail (o cartão da busca mostra o motorista).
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
    createdAt: '2026-11-24T12:00:00+00:00',
  };
}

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

  it('#47/CA2: busca a oferta pelo id na REST do Supabase, com o bairro e o ponto embutidos, no modelo do app', async () => {
    const resultado = firstValueFrom(service.buscarPorId('7'));

    const req = http.expectOne((r) => r.url === URL_OFERTAS);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('id')).toBe('eq.7');
    const select = req.request.params.get('select') ?? '';
    expect(select).toContain('neighborhood:neighborhoods(');
    expect(select).toContain('pickup_point:pickup_points(');
    req.flush([
      linha('7', '2026-12-01T10:30:00+00:00', {
        direction: 'outbound',
        neighborhood_id: '1',
        pickup_point_id: '2',
        available_seats: 3,
        notes: 'Espero 5 minutos',
        neighborhood: { id: '1', name: 'Centro' },
        pickup_point: {
          id: '2',
          neighborhood_id: '1',
          label: 'Igreja matriz',
          sort_order: 2,
          cep: null,
        },
      }),
    ]);

    expect(await resultado).toEqual<RideOfferDetalhada>({
      id: '7',
      driverId: 'fulano@alunos.utfpr.edu.br',
      direction: 'outbound',
      neighborhoodId: '1',
      pickupPointId: '2',
      departureTime: '2026-12-01T10:30:00+00:00',
      totalSeats: 3,
      availableSeats: 3,
      status: 'available',
      notes: 'Espero 5 minutos',
      createdAt: '2026-11-24T12:00:00+00:00',
      neighborhood: { id: '1', name: 'Centro' },
      pickupPoint: { id: '2', neighborhoodId: '1', label: 'Igreja matriz', order: 2 },
    });
  });

  it('CA14: oferta inexistente (lista vazia) vira null', async () => {
    const resultado = firstValueFrom(service.buscarPorId('6b1d0a4e-0000-4000-8000-000000000999'));

    http.expectOne((r) => r.url === URL_OFERTAS).flush([]);

    expect(await resultado).toBeNull();
  });

  it('CA14: id que não é uuid (400 do Postgres, código 22P02) vira null', async () => {
    const resultado = firstValueFrom(service.buscarPorId('999'));

    http
      .expectOne((r) => r.url === URL_OFERTAS)
      .flush(
        { code: '22P02', message: 'invalid input syntax for type uuid: "999"' },
        { status: 400, statusText: 'Bad Request' },
      );

    expect(await resultado).toBeNull();
  });

  it('CA14: erro do servidor (500) não vira null e propaga como está', async () => {
    const resultado = firstValueFrom(service.buscarPorId('7'));

    http
      .expectOne((r) => r.url === URL_OFERTAS)
      .flush({}, { status: 500, statusText: 'Server Error' });

    await expect(resultado).rejects.toMatchObject({ status: 500 });
  });
});

describe('RideOfferService.buscar', () => {
  // Relógio parado: o "horário que ainda não passou" é comparado com este instante.
  const agora = new Date('2026-11-29T12:00:00.000Z');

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

  it('#47/CA1/CA5: pede ao Supabase o sentido, o bairro, só "Disponível", só horário futuro e em ordem de horário', async () => {
    const resultado = firstValueFrom(service.buscar({ direction: 'return', neighborhoodId: '2' }));

    const req = http.expectOne((r) => r.url === URL_OFERTAS);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('direction')).toBe('eq.return');
    expect(req.request.params.get('neighborhood_id')).toBe('eq.2');
    expect(req.request.params.get('status')).toBe('eq.available');
    expect(req.request.params.get('departure_time')).toBe('gt.2026-11-29T12:00:00.000Z');
    expect(req.request.params.get('order')).toBe('departure_time.asc');
    req.flush([linha('8', '2026-12-01T21:00:00+00:00')]);

    expect(await resultado).toEqual([oferta('8', '2026-12-01T21:00:00+00:00')]);
  });

  it('CA1: mesmo que o servidor devolva, horário que já passou (ou que é agora) não volta', async () => {
    const resultado = firstValueFrom(service.buscar({ direction: 'return', neighborhoodId: '2' }));

    http
      .expectOne((r) => r.url === URL_OFERTAS)
      .flush([
        linha('1', '2026-11-29T11:59:00.000Z'),
        linha('2', '2026-11-29T12:00:00.000Z'),
        linha('3', '2026-11-29T12:01:00.000Z'),
      ]);

    expect(await resultado).toEqual([oferta('3', '2026-11-29T12:01:00.000Z')]);
  });

  it('CA8: resposta de erro do servidor (500) não vira FalhaDeRedeError e propaga como está', async () => {
    const resultado = firstValueFrom(service.buscar({ direction: 'return', neighborhoodId: '2' }));

    http
      .expectOne((r) => r.url === URL_OFERTAS)
      .flush(null, { status: 500, statusText: 'Internal Server Error' });

    const erro: unknown = await resultado.catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(HttpErrorResponse);
    expect(erro).not.toBeInstanceOf(FalhaDeRedeError);
    expect((erro as HttpErrorResponse).status).toBe(500);
  });
});

describe('RideOfferService.criar', () => {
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
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RideOfferService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('#47/CA1/CA2: faz POST /ride_offers em snake_case, "Disponível" e vagas disponíveis = vagas; motorista, e-mail, id e createdAt ficam com o banco', async () => {
    const resultado = firstValueFrom(service.criar(NOVA));

    const req = http.expectOne(URL_OFERTAS);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Prefer')).toBe('return=representation');
    expect(req.request.body).toStrictEqual({
      direction: 'return',
      neighborhood_id: '2',
      pickup_point_id: '5',
      departure_time: '2026-12-01T21:00:00.000Z',
      total_seats: 3,
      available_seats: 3,
      status: 'available',
      notes: 'Espero 5 minutos',
    });

    req.flush([
      linha('42', '2026-12-01T21:00:00+00:00', {
        available_seats: 3,
        notes: 'Espero 5 minutos',
      }),
    ]);

    expect(await resultado).toEqual<RideOffer>({
      ...oferta('42', '2026-12-01T21:00:00+00:00'),
      availableSeats: 3,
      notes: 'Espero 5 minutos',
    });
  });

  it('CA11: resposta de erro do servidor (500) não vira FalhaDeRedeError e propaga como está', async () => {
    const resultado = firstValueFrom(service.criar(NOVA));

    http
      .expectOne(URL_OFERTAS)
      .flush(null, { status: 500, statusText: 'Internal Server Error' });

    const erro: unknown = await resultado.catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(HttpErrorResponse);
    expect(erro).not.toBeInstanceOf(FalhaDeRedeError);
    expect((erro as HttpErrorResponse).status).toBe(500);
  });
});

describe('RideOfferService.atualizar', () => {
  const MUDANCA: MudancaDaOferta = {
    departureTime: '2026-12-02T22:00:00.000Z',
    totalSeats: 4,
    notes: 'Saio do bloco A',
  };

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

  it('CA2/CA6: faz PATCH /ride_offers?id=eq.<id> em snake_case, vagas disponíveis = vagas, e devolve a oferta', async () => {
    const resultado = firstValueFrom(service.atualizar('7', MUDANCA));

    const req = http.expectOne((r) => r.url === URL_OFERTAS);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.params.get('id')).toBe('eq.7');
    expect(req.request.headers.get('Prefer')).toBe('return=representation');
    expect(req.request.body).toStrictEqual({
      departure_time: '2026-12-02T22:00:00.000Z',
      total_seats: 4,
      available_seats: 4,
      notes: 'Saio do bloco A',
    });

    req.flush([
      linha('7', '2026-12-02T22:00:00+00:00', {
        total_seats: 4,
        available_seats: 4,
        notes: 'Saio do bloco A',
      }),
    ]);

    expect(await resultado).toEqual<RideOffer>({
      ...oferta('7', '2026-12-02T22:00:00+00:00'),
      totalSeats: 4,
      availableSeats: 4,
      notes: 'Saio do bloco A',
    });
  });

  it('CA6/CA7: nenhuma linha alterada ([] do RLS: não é o dono, já passou ou não existe) vira OfertaNaoAlteradaError', async () => {
    const resultado = firstValueFrom(service.atualizar('7', MUDANCA));

    http.expectOne((r) => r.url === URL_OFERTAS).flush([]);

    await expect(resultado).rejects.toBeInstanceOf(OfertaNaoAlteradaError);
  });
});

describe('RideOfferService.apagar', () => {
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

  it('CA5/CA6: faz DELETE /ride_offers?id=eq.<id> e termina sem erro quando a linha é apagada', async () => {
    const resultado = firstValueFrom(service.apagar('7'));

    const req = http.expectOne((r) => r.url === URL_OFERTAS);
    expect(req.request.method).toBe('DELETE');
    expect(req.request.params.get('id')).toBe('eq.7');
    expect(req.request.headers.get('Prefer')).toBe('return=representation');
    req.flush([linha('7', '2026-12-02T22:00:00+00:00')]);

    await expect(resultado).resolves.toBeUndefined();
  });

  it('CA6/CA7: nenhuma linha apagada ([] do RLS: não é o dono, já passou ou não existe) vira OfertaNaoAlteradaError', async () => {
    const resultado = firstValueFrom(service.apagar('7'));

    http.expectOne((r) => r.url === URL_OFERTAS).flush([]);

    await expect(resultado).rejects.toBeInstanceOf(OfertaNaoAlteradaError);
  });
});
