import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { API_URL } from '../config/api.config';
import { Neighborhood } from '../models/neighborhood';
import { FalhaDeRedeError } from './auth.service';
import { NeighborhoodService } from './neighborhood.service';

describe('NeighborhoodService.listar', () => {
  let service: NeighborhoodService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(NeighborhoodService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('CA15: busca os bairros já com os seus pontos em GET /neighborhoods?_embed=pickupPoints', async () => {
    const bairros: Neighborhood[] = [
      {
        id: '1',
        name: 'Centro',
        pickupPoints: [
          { id: '1', neighborhoodId: '1', label: 'Praça central', order: 1 },
          { id: '2', neighborhoodId: '1', label: 'Igreja matriz', order: 2 },
          { id: '3', neighborhoodId: '1', label: 'Terminal central', order: 3 },
        ],
      },
    ];

    const resultado = firstValueFrom(service.listar());

    const req = http.expectOne(
      (r) => r.url === `${API_URL}/neighborhoods` && r.params.get('_embed') === 'pickupPoints',
    );
    expect(req.request.method).toBe('GET');
    req.flush(bairros);

    expect(await resultado).toEqual(bairros);
  });

  it('#47: busca os bairros na REST do Supabase, com os pontos embutidos, e traduz snake_case para o modelo do app', async () => {
    const resultado = firstValueFrom(service.listar());

    const req = http.expectOne(
      (r) =>
        r.method === 'GET' &&
        r.url === `${environment.supabase.url}/rest/v1/neighborhoods` &&
        (r.params.get('select') ?? '').includes('pickup_points('),
    );
    req.flush([
      {
        id: '1',
        name: 'Centro',
        pickup_points: [
          { id: '2', neighborhood_id: '1', label: 'Igreja matriz', sort_order: 2, cep: '80020310' },
          { id: '1', neighborhood_id: '1', label: 'Praça central', sort_order: 1, cep: null },
        ],
      },
    ]);

    expect(await resultado).toEqual<Neighborhood[]>([
      {
        id: '1',
        name: 'Centro',
        pickupPoints: [
          { id: '1', neighborhoodId: '1', label: 'Praça central', order: 1 },
          { id: '2', neighborhoodId: '1', label: 'Igreja matriz', order: 2, cep: '80020310' },
        ],
      },
    ]);
  });

  it('CA8: sem resposta do servidor (status 0) no GET /neighborhoods vira FalhaDeRedeError', async () => {
    const resultado = firstValueFrom(service.listar());

    http.expectOne((r) => r.url === `${API_URL}/neighborhoods`).error(new ProgressEvent('error'));

    await expect(resultado).rejects.toBeInstanceOf(FalhaDeRedeError);
  });

  it('CA8: resposta de erro do servidor (500) não vira FalhaDeRedeError e propaga como está', async () => {
    const resultado = firstValueFrom(service.listar());

    http
      .expectOne((r) => r.url === `${API_URL}/neighborhoods`)
      .flush(null, { status: 500, statusText: 'Internal Server Error' });

    const erro: unknown = await resultado.catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(HttpErrorResponse);
    expect(erro).not.toBeInstanceOf(FalhaDeRedeError);
    expect((erro as HttpErrorResponse).status).toBe(500);
  });
});
