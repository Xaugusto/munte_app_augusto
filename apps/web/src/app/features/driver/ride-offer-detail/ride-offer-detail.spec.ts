import { ErrorHandler, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Subject, of, throwError } from 'rxjs';
import { routes } from '../../../app.routes';
import { PONTO_NA_FACULDADE } from '../../../core/config/api.config';
import { Endereco } from '../../../core/models/endereco';
import { RideOfferDetalhada } from '../../../core/models/ride-offer';
import { AuthService, FalhaDeRedeError } from '../../../core/services/auth.service';
import { EnderecoService } from '../../../core/services/endereco.service';
import {
  OfertaNaoAlteradaError,
  RideOfferService,
} from '../../../core/services/ride-offer.service';

// Horário montado em hora local para o texto formatado não depender do fuso da máquina.
const SAIDA = new Date(2026, 11, 1, 7, 30);

function oferta(mudancas: Partial<RideOfferDetalhada> = {}): RideOfferDetalhada {
  return {
    id: '7',
    driverId: 'fulano@alunos.utfpr.edu.br',
    direction: 'outbound',
    neighborhoodId: '1',
    pickupPointId: '2',
    departureTime: SAIDA.toISOString(),
    totalSeats: 3,
    availableSeats: 3,
    status: 'available',
    notes: 'Espero 5 minutos',
    createdAt: '2026-11-24T12:00:00.000Z',
    neighborhood: { id: '1', name: 'Centro' },
    pickupPoint: { id: '2', neighborhoodId: '1', label: 'Igreja matriz', order: 2 },
    ...mudancas,
  };
}

const ENDERECO: Endereco = {
  logradouro: 'Rua Marechal Deodoro',
  bairro: 'Centro',
  localidade: 'Curitiba',
  uf: 'PR',
};

const PONTO_COM_CEP: RideOfferDetalhada['pickupPoint'] = {
  id: '2',
  neighborhoodId: '1',
  label: 'Igreja matriz',
  order: 2,
  cep: '80010010',
};

const DONO = 'fulano@alunos.utfpr.edu.br';

let buscarPorId: ReturnType<typeof vi.fn>;
let buscarPorCep: ReturnType<typeof vi.fn>;
let apagar: ReturnType<typeof vi.fn>;
let handleError: ReturnType<typeof vi.fn>;
let sessao: ReturnType<typeof signal<{ email: string } | null>>;

async function abrirNoHarness(url: string): Promise<RouterTestingHarness> {
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  await harness.fixture.whenStable();
  harness.detectChanges();
  return harness;
}

async function abrir(url: string): Promise<HTMLElement> {
  return (await abrirNoHarness(url)).routeNativeElement as HTMLElement;
}

// Link ou botão cujo texto é exatamente o rótulo dado.
function acao(raiz: HTMLElement, rotulo: string): HTMLElement | undefined {
  return Array.from(raiz.querySelectorAll<HTMLElement>('a, button')).find(
    (el) => el.textContent?.trim() === rotulo,
  );
}

// Valor do <dd> que acompanha o <dt> com o rótulo dado.
function valorDe(raiz: HTMLElement, rotulo: string): string | undefined {
  const termo = Array.from(raiz.querySelectorAll('dt')).find(
    (dt) => dt.textContent?.trim() === rotulo,
  );
  return termo?.nextElementSibling?.textContent?.replace(/\s+/g, ' ').trim();
}

describe('RideOfferDetail (tela da oferta)', () => {
  beforeEach(() => {
    buscarPorId = vi.fn(() => of(oferta()));
    buscarPorCep = vi.fn(() => of(ENDERECO));
    apagar = vi.fn(() => of(undefined));
    handleError = vi.fn();
    sessao = signal<{ email: string } | null>({ email: DONO });
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        {
          provide: AuthService,
          useValue: {
            sessao,
            autenticado: signal(true),
            restaurarSessao: () => Promise.resolve(),
          },
        },
        { provide: RideOfferService, useValue: { buscarPorId, apagar } },
        { provide: EnderecoService, useValue: { buscarPorCep } },
        { provide: ErrorHandler, useValue: { handleError } },
      ],
    });
  });

  it('US15 CA1: ponto com CEP mostra a linha "Endereço", consultada pelo CEP, logo abaixo de "Ponto"', async () => {
    buscarPorId.mockReturnValue(of(oferta({ pickupPoint: PONTO_COM_CEP })));

    const raiz = await abrir('/ofertas/7');

    expect(buscarPorCep).toHaveBeenCalledWith('80010010');
    expect(valorDe(raiz, 'Endereço')).toBe('Rua Marechal Deodoro — Centro, Curitiba/PR');
    const linhaDoPonto = Array.from(raiz.querySelectorAll('dt')).find(
      (dt) => dt.textContent?.trim() === 'Ponto',
    )?.parentElement;
    expect(
      linhaDoPonto?.nextElementSibling?.querySelector('dt')?.textContent?.trim(),
      'linha logo abaixo de "Ponto"',
    ).toBe('Endereço');
  });

  it('US15 CA2: ViaCEP fora do ar mostra "Endereço indisponível." e o restante dos detalhes continua na tela', async () => {
    buscarPorId.mockReturnValue(of(oferta({ pickupPoint: PONTO_COM_CEP })));
    buscarPorCep.mockReturnValue(throwError(() => new Error('falha de rede')));

    const raiz = await abrir('/ofertas/7');

    expect(valorDe(raiz, 'Endereço')).toBe('Endereço indisponível.');
    expect(valorDe(raiz, 'Sentido')).toBe('Ida');
    expect(valorDe(raiz, 'Ponto')).toBe('Igreja matriz');
    expect(valorDe(raiz, 'Horário')).toBe('01/12 às 07:30');
    expect(valorDe(raiz, 'Vagas')).toBe('3');
    expect(valorDe(raiz, 'Observações')).toBe('Espero 5 minutos');
  });

  it('US15 CA3: CEP que o ViaCEP não conhece mostra "Endereço indisponível." e o restante dos detalhes continua na tela', async () => {
    buscarPorId.mockReturnValue(of(oferta({ pickupPoint: PONTO_COM_CEP })));
    buscarPorCep.mockReturnValue(of(null));

    const raiz = await abrir('/ofertas/7');

    expect(valorDe(raiz, 'Endereço')).toBe('Endereço indisponível.');
    expect(valorDe(raiz, 'Ponto')).toBe('Igreja matriz');
    expect(valorDe(raiz, 'Vagas')).toBe('3');
  });

  it('US15 CA4: com a consulta ao ViaCEP pendente, mostra "Carregando endereço…" e o restante dos detalhes já aparece', async () => {
    buscarPorId.mockReturnValue(of(oferta({ pickupPoint: PONTO_COM_CEP })));
    buscarPorCep.mockReturnValue(new Subject<Endereco | null>());

    const raiz = await abrir('/ofertas/7');

    expect(valorDe(raiz, 'Endereço')).toBe('Carregando endereço…');
    expect(valorDe(raiz, 'Sentido')).toBe('Ida');
    expect(valorDe(raiz, 'Ponto')).toBe('Igreja matriz');
    expect(valorDe(raiz, 'Horário')).toBe('01/12 às 07:30');
    expect(valorDe(raiz, 'Vagas')).toBe('3');
    expect(valorDe(raiz, 'Observações')).toBe('Espero 5 minutos');
  });

  it('US15 CA4: quando a resposta do ViaCEP chega, "Carregando endereço…" dá lugar ao endereço', async () => {
    const consulta = new Subject<Endereco | null>();
    buscarPorId.mockReturnValue(of(oferta({ pickupPoint: PONTO_COM_CEP })));
    buscarPorCep.mockReturnValue(consulta);

    const harness = await abrirNoHarness('/ofertas/7');
    const raiz = harness.routeNativeElement as HTMLElement;
    expect(valorDe(raiz, 'Endereço')).toBe('Carregando endereço…');

    consulta.next(ENDERECO);
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(valorDe(raiz, 'Endereço')).toBe('Rua Marechal Deodoro — Centro, Curitiba/PR');
  });

  it('US15 CA5: ponto sem CEP não mostra a linha "Endereço" e não consulta o ViaCEP', async () => {
    const raiz = await abrir('/ofertas/7');

    expect(valorDe(raiz, 'Ponto')).toBe('Igreja matriz');
    expect(valorDe(raiz, 'Endereço')).toBeUndefined();
    expect(buscarPorCep).not.toHaveBeenCalled();
  });

  it('CA2: /ofertas/<id> busca a oferta do endereço e mostra sentido, bairro, ponto, horário, vagas e observações', async () => {
    const raiz = await abrir('/ofertas/7');

    expect(buscarPorId).toHaveBeenCalledWith('7');
    expect(TestBed.inject(Router).url).toBe('/ofertas/7');
    expect(valorDe(raiz, 'Sentido')).toBe('Ida');
    expect(valorDe(raiz, 'Bairro')).toBe('Centro');
    expect(valorDe(raiz, 'Ponto')).toBe('Igreja matriz');
    expect(valorDe(raiz, 'Trajeto')).toBe(`Igreja matriz → ${PONTO_NA_FACULDADE}`);
    expect(valorDe(raiz, 'Horário')).toBe('01/12 às 07:30');
    expect(valorDe(raiz, 'Vagas')).toBe('3');
    expect(valorDe(raiz, 'Observações')).toBe('Espero 5 minutos');
  });

  it('CA2: oferta de volta mostra "Volta" e o trajeto saindo da faculdade', async () => {
    buscarPorId.mockReturnValue(of(oferta({ direction: 'return' })));

    const raiz = await abrir('/ofertas/7');

    expect(valorDe(raiz, 'Sentido')).toBe('Volta');
    expect(valorDe(raiz, 'Trajeto')).toBe(`${PONTO_NA_FACULDADE} → Igreja matriz`);
  });

  it('CA2: sem observações, a linha "Observações" não aparece', async () => {
    buscarPorId.mockReturnValue(of(oferta({ notes: '' })));

    const raiz = await abrir('/ofertas/7');

    expect(valorDe(raiz, 'Sentido')).toBe('Ida');
    expect(valorDe(raiz, 'Observações')).toBeUndefined();
  });

  it('CA1: com ?publicada=1, mostra o aviso "Oferta publicada."', async () => {
    const raiz = await abrir('/ofertas/7?publicada=1');

    expect(raiz.querySelector('[role="status"]')?.textContent?.trim()).toBe('Oferta publicada.');
  });

  it('CA1: sem ?publicada, o aviso "Oferta publicada." não aparece', async () => {
    const raiz = await abrir('/ofertas/7');

    expect(valorDe(raiz, 'Sentido')).toBe('Ida');
    expect(raiz.textContent).not.toContain('Oferta publicada.');
  });

  it('US17 CA2: com ?atualizada=1, mostra o aviso "Oferta atualizada." e os dados da oferta', async () => {
    buscarPorId.mockReturnValue(
      of(oferta({ totalSeats: 2, availableSeats: 2, notes: 'Saio pontual' })),
    );

    const raiz = await abrir('/ofertas/7?atualizada=1');

    expect(raiz.querySelector('[role="status"]')?.textContent?.trim()).toBe('Oferta atualizada.');
    expect(valorDe(raiz, 'Vagas')).toBe('2');
    expect(valorDe(raiz, 'Observações')).toBe('Saio pontual');
  });

  it('US17 CA2: sem ?atualizada, o aviso "Oferta atualizada." não aparece', async () => {
    const raiz = await abrir('/ofertas/7');

    expect(valorDe(raiz, 'Sentido')).toBe('Ida');
    expect(raiz.textContent).not.toContain('Oferta atualizada.');
  });

  it('US17 CA8: id de oferta inexistente leva à página não encontrada, sem abrir os detalhes', async () => {
    buscarPorId.mockReturnValue(of(null));

    const raiz = await abrir('/ofertas/999');

    expect(buscarPorId).toHaveBeenCalledWith('999');
    expect(TestBed.inject(Router).url).toBe('/pagina-nao-encontrada');
    expect(raiz.querySelector('h1')?.textContent?.trim()).toBe('Página não encontrada');
    expect(raiz.querySelector('app-ride-offer-detail')).toBeNull();
    expect(raiz.textContent).not.toContain('Oferta não encontrada.');
  });

  describe('US17: ações "Editar" e "Excluir"', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('US17 CA1: o dono de oferta que ainda não aconteceu vê "Editar" (link para a edição) e "Excluir"', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 10, 30, 12, 0));

      const raiz = await abrir('/ofertas/7');

      const editar = acao(raiz, 'Editar');
      expect(editar?.tagName).toBe('A');
      expect(editar?.getAttribute('href')).toBe('/ofertas/7/editar');
      const excluir = acao(raiz, 'Excluir');
      expect(excluir?.tagName).toBe('BUTTON');
      expect(excluir?.getAttribute('type')).toBe('button');
    });

    it('US17 CA1: quem não publicou a oferta não vê "Editar" nem "Excluir"', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 10, 30, 12, 0));
      sessao.set({ email: 'ciclano@alunos.utfpr.edu.br' });

      const raiz = await abrir('/ofertas/7');

      expect(valorDe(raiz, 'Sentido')).toBe('Ida');
      expect(acao(raiz, 'Editar')).toBeUndefined();
      expect(acao(raiz, 'Excluir')).toBeUndefined();
    });

    it('US17 CA7: o dono de oferta cujo horário já passou não vê "Editar" nem "Excluir"', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 11, 1, 7, 31));

      const raiz = await abrir('/ofertas/7');

      expect(valorDe(raiz, 'Sentido')).toBe('Ida');
      expect(acao(raiz, 'Editar')).toBeUndefined();
      expect(acao(raiz, 'Excluir')).toBeUndefined();
    });
  });

  describe('US17 CA5: "Excluir" com confirmação', () => {
    const PERGUNTA = 'Excluir esta oferta? Ela some da busca.';

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 10, 30, 12, 0));
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
    });

    function responder(confirmou: boolean): ReturnType<typeof vi.spyOn> {
      return vi.spyOn(window, 'confirm').mockReturnValue(confirmou);
    }

    async function excluir(harness: RouterTestingHarness): Promise<void> {
      const botao = acao(harness.routeNativeElement as HTMLElement, 'Excluir');
      expect(botao, 'botão "Excluir"').toBeTruthy();
      botao!.click();
      harness.detectChanges();
      await harness.fixture.whenStable();
    }

    it('confirmando, pergunta "Excluir esta oferta? Ela some da busca.", apaga a oferta e vai para /inicio?excluida=1', async () => {
      const confirmar = responder(true);
      const harness = await abrirNoHarness('/ofertas/7');

      await excluir(harness);

      expect(confirmar).toHaveBeenCalledTimes(1);
      expect(confirmar).toHaveBeenCalledWith(PERGUNTA);
      expect(apagar).toHaveBeenCalledTimes(1);
      expect(apagar).toHaveBeenCalledWith('7');
      expect(TestBed.inject(Router).url).toBe('/inicio?excluida=1');
      expect(handleError).not.toHaveBeenCalled();
    });

    it('recusando, não apaga a oferta e continua nos detalhes', async () => {
      const confirmar = responder(false);
      const harness = await abrirNoHarness('/ofertas/7');

      await excluir(harness);

      expect(confirmar).toHaveBeenCalledWith(PERGUNTA);
      expect(apagar).not.toHaveBeenCalled();
      expect(TestBed.inject(Router).url).toBe('/ofertas/7');
      expect(valorDe(harness.routeNativeElement as HTMLElement, 'Sentido')).toBe('Ida');
    });

    it('erro ao apagar é repassado ao ErrorHandler e não sai dos detalhes', async () => {
      responder(true);
      const erro = new Error('falha ao apagar');
      apagar.mockReturnValue(throwError(() => erro));
      const harness = await abrirNoHarness('/ofertas/7');

      await excluir(harness);

      expect(handleError).toHaveBeenCalledWith(erro);
      expect(TestBed.inject(Router).url).toBe('/ofertas/7');
    });

    const FALHA_AO_EXCLUIR =
      'Não foi possível excluir a oferta. Verifique sua conexão e tente novamente.';

    function avisoDeFalha(raiz: HTMLElement): string | undefined {
      return Array.from(raiz.querySelectorAll('[role="alert"]'))
        .map((el) => el.textContent?.replace(/\s+/g, ' ').trim())
        .find((texto) => texto === FALHA_AO_EXCLUIR);
    }

    it.each([
      ['FalhaDeRedeError', () => new FalhaDeRedeError()],
      ['OfertaNaoAlteradaError', () => new OfertaNaoAlteradaError()],
    ])(
      'US17 CA10: com %s, avisa a falha, continua nos detalhes e "Excluir" segue disponível',
      async (_nome, criarErro) => {
        responder(true);
        apagar.mockReturnValue(throwError(criarErro));
        const harness = await abrirNoHarness('/ofertas/7');

        await excluir(harness);

        const raiz = harness.routeNativeElement as HTMLElement;
        expect(avisoDeFalha(raiz)).toBe(FALHA_AO_EXCLUIR);
        expect(TestBed.inject(Router).url).toBe('/ofertas/7');
        expect(valorDe(raiz, 'Sentido')).toBe('Ida');
        expect(valorDe(raiz, 'Vagas')).toBe('3');
        const botao = acao(raiz, 'Excluir') as HTMLButtonElement | undefined;
        expect(botao, 'botão "Excluir"').toBeTruthy();
        expect(botao!.disabled).toBe(false);
        expect(handleError).not.toHaveBeenCalled();
      },
    );

    it('US17 CA12: com o pedido pendente, o botão fica desligado com "Excluindo…" e um segundo toque não apaga de novo', async () => {
      const confirmar = responder(true);
      apagar.mockReturnValue(new Subject<void>());
      const harness = await abrirNoHarness('/ofertas/7');

      await excluir(harness);

      const raiz = harness.routeNativeElement as HTMLElement;
      expect(acao(raiz, 'Excluir')).toBeUndefined();
      const botao = acao(raiz, 'Excluindo…') as HTMLButtonElement | undefined;
      expect(botao, 'botão "Excluindo…"').toBeTruthy();
      expect(botao!.disabled).toBe(true);

      botao!.click();
      harness.detectChanges();
      await harness.fixture.whenStable();

      expect(apagar).toHaveBeenCalledTimes(1);
      expect(confirmar).toHaveBeenCalledTimes(1);
      expect(TestBed.inject(Router).url).toBe('/ofertas/7');
    });

    it('US17 CA10: depois da falha, tocar de novo pergunta outra vez, apaga de novo e o aviso some no novo pedido', async () => {
      const confirmar = responder(true);
      apagar.mockReturnValueOnce(throwError(() => new FalhaDeRedeError()));
      apagar.mockReturnValueOnce(new Subject<void>());
      const harness = await abrirNoHarness('/ofertas/7');
      const raiz = harness.routeNativeElement as HTMLElement;

      await excluir(harness);
      expect(avisoDeFalha(raiz)).toBe(FALHA_AO_EXCLUIR);

      await excluir(harness);

      expect(confirmar).toHaveBeenCalledTimes(2);
      expect(apagar).toHaveBeenCalledTimes(2);
      expect(avisoDeFalha(raiz)).toBeUndefined();
    });

    it('US17 CA10: depois da falha, recusar a nova pergunta mantém o aviso e não apaga', async () => {
      const confirmar = responder(true);
      apagar.mockReturnValueOnce(throwError(() => new FalhaDeRedeError()));
      const harness = await abrirNoHarness('/ofertas/7');
      const raiz = harness.routeNativeElement as HTMLElement;

      await excluir(harness);
      confirmar.mockReturnValue(false);
      await excluir(harness);

      expect(apagar).toHaveBeenCalledTimes(1);
      expect(avisoDeFalha(raiz)).toBe(FALHA_AO_EXCLUIR);
    });
  });
});
