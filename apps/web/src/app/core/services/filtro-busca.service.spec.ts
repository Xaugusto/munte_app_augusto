import { TestBed } from '@angular/core/testing';
import { FiltroBuscaService } from './filtro-busca.service';

describe('FiltroBuscaService (o último filtro da busca, neste navegador)', () => {
  let service: FiltroBuscaService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(FiltroBuscaService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('CA7: sem nada lembrado, ler() devolve null', () => {
    expect(service.ler()).toBeNull();
  });

  it('CA7: lembrar grava o filtro na chave munte.filtroBusca e ler() o devolve', () => {
    service.lembrar({ direction: 'return', neighborhoodId: '2' });

    expect(JSON.parse(localStorage.getItem('munte.filtroBusca') ?? 'null')).toEqual({
      direction: 'return',
      neighborhoodId: '2',
    });
    expect(service.ler()).toEqual({ direction: 'return', neighborhoodId: '2' });
  });

  it('CA7: o filtro lembrado vale para um service novo (o app aberto de novo)', () => {
    service.lembrar({ direction: 'outbound', neighborhoodId: '1' });
    TestBed.resetTestingModule();

    expect(TestBed.inject(FiltroBuscaService).ler()).toEqual({
      direction: 'outbound',
      neighborhoodId: '1',
    });
  });

  it('CA7: lembrar de novo troca o filtro lembrado pelo último', () => {
    service.lembrar({ direction: 'outbound', neighborhoodId: '1' });
    service.lembrar({ direction: 'return', neighborhoodId: '2' });

    expect(service.ler()).toEqual({ direction: 'return', neighborhoodId: '2' });
  });

  it('CA7: esquecer apaga o filtro lembrado', () => {
    service.lembrar({ direction: 'return', neighborhoodId: '2' });
    expect(service.ler()).not.toBeNull();

    service.esquecer();

    expect(localStorage.getItem('munte.filtroBusca')).toBeNull();
    expect(service.ler()).toBeNull();
  });

  it.each([
    ['JSON quebrado', '{"direction":'],
    ['um valor que não é objeto', '"outbound"'],
    ['null', 'null'],
    ['sem o bairro', '{"direction":"outbound"}'],
    ['bairro que não é texto', '{"direction":"outbound","neighborhoodId":2}'],
    ['sentido desconhecido', '{"direction":"ida","neighborhoodId":"1"}'],
  ])('CA7: com %s gravado na chave, ler() devolve null em vez de quebrar', (_caso, gravado) => {
    localStorage.setItem('munte.filtroBusca', gravado);

    expect(service.ler()).toBeNull();
  });
});
