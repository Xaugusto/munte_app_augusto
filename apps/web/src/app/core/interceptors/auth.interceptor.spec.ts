import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { API_URL, VIACEP_URL } from '../config/api.config';
import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';

const TOKEN_DA_SESSAO = 'token-da-sessao';
const CEP = '80010010';

describe('authInterceptor', () => {
  let http: HttpTestingController;
  let httpClient: HttpClient;
  let token: string | null;

  beforeEach(() => {
    token = TOKEN_DA_SESSAO;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { accessToken: () => token } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
  });

  afterEach(() => {
    http.verify();
  });

  it('CA11: com sessão ativa, a requisição à API do app leva Authorization: Bearer <token>', async () => {
    const requisicao = firstValueFrom(httpClient.get(`${API_URL}/rideOffers`));

    const req = http.expectOne(`${API_URL}/rideOffers`);
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${TOKEN_DA_SESSAO}`);
    req.flush([]);

    expect(await requisicao).toEqual([]);
  });

  it('CA11: sem sessão, a requisição à API do app não leva Authorization', async () => {
    token = null;

    const requisicao = firstValueFrom(httpClient.get(`${API_URL}/rideOffers`));

    const req = http.expectOne(`${API_URL}/rideOffers`);
    expect(req.request.headers.get('Authorization')).toBeNull();
    req.flush([]);

    expect(await requisicao).toEqual([]);
  });

  it('CA11: chamada ao ViaCEP não leva Authorization, mesmo com sessão ativa', async () => {
    const requisicao = firstValueFrom(httpClient.get(`${VIACEP_URL}/${CEP}/json/`));

    const req = http.expectOne(`${VIACEP_URL}/${CEP}/json/`);
    expect(req.request.headers.get('Authorization')).toBeNull();
    req.flush({ logradouro: 'Rua Marechal Deodoro' });

    expect(await requisicao).toEqual({ logradouro: 'Rua Marechal Deodoro' });
  });
});
