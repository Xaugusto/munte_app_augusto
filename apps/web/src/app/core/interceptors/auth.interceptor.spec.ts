import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API_URL, VIACEP_URL } from '../config/api.config';
import { environment } from '../../../environments/environment';
import { AuthService, FalhaDeRedeError } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';

const TOKEN_DA_SESSAO = 'token-da-sessao';
const CEP = '80010010';

describe('authInterceptor', () => {
  let http: HttpTestingController;
  let httpClient: HttpClient;
  let token: string | null;
  let navigateByUrl: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    token = TOKEN_DA_SESSAO;
    navigateByUrl = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { accessToken: () => token } },
        { provide: Router, useValue: { navigateByUrl } },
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

  it('#47: toda requisição ao Supabase leva o apikey (chave publicável), com ou sem sessão', async () => {
    const comSessao = firstValueFrom(httpClient.get(`${API_URL}/ride_offers`));
    const req1 = http.expectOne(`${API_URL}/ride_offers`);
    expect(req1.request.headers.get('apikey')).toBe(environment.supabase.publishableKey);
    req1.flush([]);
    await comSessao;

    token = null;
    const semSessao = firstValueFrom(httpClient.get(`${API_URL}/ride_offers`));
    const req2 = http.expectOne(`${API_URL}/ride_offers`);
    expect(req2.request.headers.get('apikey')).toBe(environment.supabase.publishableKey);
    expect(req2.request.headers.get('Authorization')).toBeNull();
    req2.flush([]);
    await semSessao;
  });

  it('#47: chamada ao ViaCEP não leva o apikey', async () => {
    const requisicao = firstValueFrom(httpClient.get(`${VIACEP_URL}/${CEP}/json/`));

    const req = http.expectOne(`${VIACEP_URL}/${CEP}/json/`);
    expect(req.request.headers.get('apikey')).toBeNull();
    req.flush({});

    await requisicao;
  });

  it('#47: 401 do Supabase leva a pessoa para /entrar e o erro segue para quem chamou', async () => {
    const requisicao = firstValueFrom(httpClient.get(`${API_URL}/ride_offers`));

    http
      .expectOne(`${API_URL}/ride_offers`)
      .flush({ message: 'JWT expired' }, { status: 401, statusText: 'Unauthorized' });

    const erro: unknown = await requisicao.catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(HttpErrorResponse);
    expect(navigateByUrl).toHaveBeenCalledWith('/entrar');
  });

  it('#47: Supabase fora do ar (status 0) vira FalhaDeRedeError, com mensagem compreensível', async () => {
    const requisicao = firstValueFrom(httpClient.get(`${API_URL}/ride_offers`));

    http.expectOne(`${API_URL}/ride_offers`).error(new ProgressEvent('error'));

    const erro: unknown = await requisicao.catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(FalhaDeRedeError);
    expect((erro as FalhaDeRedeError).message).not.toBe('');
    expect(navigateByUrl).not.toHaveBeenCalled();
  });

  it('#47: 401 de outro serviço (ViaCEP) não leva para /entrar', async () => {
    const requisicao = firstValueFrom(httpClient.get(`${VIACEP_URL}/${CEP}/json/`));

    http
      .expectOne(`${VIACEP_URL}/${CEP}/json/`)
      .flush(null, { status: 401, statusText: 'Unauthorized' });

    await requisicao.catch(() => undefined);
    expect(navigateByUrl).not.toHaveBeenCalled();
  });
});
