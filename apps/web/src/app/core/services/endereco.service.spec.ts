import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { EnderecoService } from './endereco.service';

describe('EnderecoService.buscarPorCep', () => {
  let service: EnderecoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(EnderecoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('CA1: consulta GET https://viacep.com.br/ws/<cep>/json/ e devolve logradouro, bairro, localidade e uf', async () => {
    const resultado = firstValueFrom(service.buscarPorCep('80010010'));

    const req = http.expectOne('https://viacep.com.br/ws/80010010/json/');
    expect(req.request.method).toBe('GET');
    // Resposta no formato do ViaCEP, com os campos que a tela não usa.
    req.flush({
      cep: '80010-010',
      logradouro: 'Rua Marechal Deodoro',
      complemento: 'até 629/630',
      unidade: '',
      bairro: 'Centro',
      localidade: 'Curitiba',
      uf: 'PR',
      estado: 'Paraná',
      regiao: 'Sul',
      ibge: '4106902',
      gia: '',
      ddd: '41',
      siafi: '7535',
    });

    expect(await resultado).toEqual({
      logradouro: 'Rua Marechal Deodoro',
      bairro: 'Centro',
      localidade: 'Curitiba',
      uf: 'PR',
    });
  });

  it('CA3: CEP que o ViaCEP não conhece ({ "erro": "true" }) vira null', async () => {
    const resultado = firstValueFrom(service.buscarPorCep('99999999'));

    http.expectOne('https://viacep.com.br/ws/99999999/json/').flush({ erro: 'true' });

    expect(await resultado).toBeNull();
  });

  it('CA2: falha do servidor chega a quem consulta como erro', async () => {
    const resultado = firstValueFrom(service.buscarPorCep('80010010'));

    http
      .expectOne('https://viacep.com.br/ws/80010010/json/')
      .flush('fora do ar', { status: 503, statusText: 'Service Unavailable' });

    await expect(resultado).rejects.toMatchObject({ status: 503 });
  });
});
