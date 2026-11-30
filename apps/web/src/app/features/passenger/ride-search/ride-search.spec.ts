import { signal } from '@angular/core';
import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Subject, of, throwError } from 'rxjs';
import { routes } from '../../../app.routes';
import { Neighborhood } from '../../../core/models/neighborhood';
import { FiltroBusca, RideOffer } from '../../../core/models/ride-offer';
import { AuthService, FalhaDeRedeError } from '../../../core/services/auth.service';
import { FiltroBuscaService } from '../../../core/services/filtro-busca.service';
import { NeighborhoodService } from '../../../core/services/neighborhood.service';
import { RideOfferService } from '../../../core/services/ride-offer.service';

// Os pontos do Centro vêm fora de ordem de propósito: a tela os mostra pela ordem (order).
const BAIRROS: Neighborhood[] = [
  {
    id: '1',
    name: 'Centro',
    pickupPoints: [
      { id: '2', neighborhoodId: '1', label: 'Igreja matriz', order: 2 },
      { id: '3', neighborhoodId: '1', label: 'Terminal central', order: 3 },
      { id: '1', neighborhoodId: '1', label: 'Praça central', order: 1 },
    ],
  },
  {
    id: '2',
    name: 'Vila Nova',
    pickupPoints: [
      { id: '4', neighborhoodId: '2', label: 'Escola estadual', order: 1 },
      { id: '5', neighborhoodId: '2', label: 'Posto de saúde', order: 2 },
      { id: '6', neighborhoodId: '2', label: 'Mercado do bairro', order: 3 },
    ],
  },
];

// Horário montado em hora local para o texto formatado não depender do fuso da máquina.
function oferta(
  id: string,
  pickupPointId: string,
  hora: number,
  minuto: number,
  availableSeats: number,
): RideOffer {
  return {
    id,
    driverId: `motorista${id}@alunos.utfpr.edu.br`,
    direction: 'outbound',
    neighborhoodId: '1',
    pickupPointId,
    departureTime: new Date(2026, 11, 1, hora, minuto).toISOString(),
    totalSeats: 3,
    availableSeats,
    status: 'available',
    notes: '',
    createdAt: '2026-11-24T12:00:00.000Z',
  };
}

// Ofertas do Centro como o service as devolve (já em ordem de horário), com os pontos
// misturados. O Terminal central (ponto 3) fica sem oferta.
const OFERTAS_DO_CENTRO: RideOffer[] = [
  oferta('11', '2', 7, 0, 3),
  oferta('12', '1', 7, 15, 1),
  oferta('13', '2', 7, 30, 2),
  oferta('14', '1', 8, 0, 3),
];

// Por padrão a busca devolve lista vazia: aí só importa com que filtro ela é chamada.
let buscar: ReturnType<typeof vi.fn>;
// A tela de detalhes (US01) carrega a oferta pelo id: devolve a oferta 13 do Centro.
let buscarPorId: ReturnType<typeof vi.fn>;
// Por padrão os bairros chegam na hora; um teste pode trocar por um Subject e entregá-los depois.
let listar: ReturnType<typeof vi.fn>;

function configurar(comSessao: boolean): void {
  buscar = vi.fn(() => of([]));
  listar = vi.fn(() => of(BAIRROS));
  buscarPorId = vi.fn(() =>
    of({
      ...oferta('13', '2', 7, 30, 2),
      neighborhood: { id: '1', name: 'Centro' },
      pickupPoint: { id: '2', neighborhoodId: '1', label: 'Igreja matriz', order: 2 },
    }),
  );
  TestBed.configureTestingModule({
    // O @defer do resultado só muda de estado quando o teste manda (render), sem esperar o
    // navegador ficar ocioso.
    deferBlockBehavior: DeferBlockBehavior.Manual,
    providers: [
      provideRouter(routes, withComponentInputBinding()),
      {
        provide: AuthService,
        useValue: {
          sessao: signal(comSessao ? { email: 'fulano@alunos.utfpr.edu.br' } : null),
          autenticado: signal(comSessao),
          restaurarSessao: () => Promise.resolve(),
        },
      },
      { provide: NeighborhoodService, useValue: { listar } },
      { provide: RideOfferService, useValue: { buscar, buscarPorId } },
    ],
  });
}

// A rota ativa é a casca (Shell); a busca fica no <main> dela.
function telaDaBusca(harness: RouterTestingHarness): HTMLElement {
  const tela = harness.routeNativeElement?.querySelector<HTMLElement>('app-ride-search');
  expect(tela, 'tela da busca').toBeTruthy();
  return tela!;
}

// O aviso do CA8, quando o servidor não responde.
const AVISO_DE_FALHA =
  'Não foi possível carregar as caronas. Verifique sua conexão e tente novamente.';

// O aviso do CA9, enquanto a busca espera o servidor (os bairros ou as ofertas).
const CARREGANDO = 'Carregando caronas…';

// O service converte o "servidor não responde" (status 0) nesta falha (CA8).
function semResposta() {
  return throwError(() => new FalhaDeRedeError());
}

// O filtro lembrado mora no localStorage (FiltroBuscaService de verdade): cada teste começa sem
// lembrança, para o filtro escolhido num teste não abrir o seguinte.
function filtroLembrado(): ReturnType<FiltroBuscaService['ler']> {
  return TestBed.inject(FiltroBuscaService).ler();
}

describe('RideSearch (tela da busca)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('CA10: sem sessão, abrir /caronas leva à tela Entrar', async () => {
    configurar(false);
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/caronas');

    expect(TestBed.inject(Router).url).toBe('/entrar');
    expect(harness.routeNativeElement?.querySelector('app-ride-search')).toBeNull();
  });

  it('CA4: com sessão e sem filtro, /caronas mostra "Ida" marcado, os bairros com "Selecione" e o aviso para escolher o bairro, sem ofertas', async () => {
    configurar(true);
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/caronas');
    harness.detectChanges();
    const raiz = telaDaBusca(harness);

    expect(TestBed.inject(Router).url).toBe('/caronas');

    const radios = Array.from(raiz.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
    const marcados = radios.filter((radio) => radio.checked);
    expect(marcados.map((radio) => radio.closest('label')?.textContent?.trim())).toEqual(['Ida']);

    const bairro = raiz.querySelector<HTMLSelectElement>('select');
    expect(bairro, 'campo do bairro').toBeTruthy();
    expect(Array.from(bairro!.options).map((o) => o.textContent?.trim())).toEqual([
      'Selecione',
      'Centro',
      'Vila Nova',
    ]);
    expect(bairro!.value).toBe('');
    expect(bairro!.selectedOptions[0]?.textContent?.trim()).toBe('Selecione');

    expect(raiz.textContent).toContain('Escolha um bairro para ver as caronas.');
    expect(raiz.querySelectorAll('app-ride-offer-card')).toHaveLength(0);
  });

  describe('CA7: com um filtro lembrado neste navegador, a busca abre com ele', () => {
    // Abre /caronas como depois de recarregar a página: o filtro já está no localStorage. Os
    // blocos @defer terminam de carregar, para o resultado aparecer se houver um.
    async function abrirComLembrado(
      lembrado: FiltroBusca,
      ofertas: RideOffer[] = [],
    ): Promise<HTMLElement> {
      configurar(true);
      buscar.mockReturnValue(of(ofertas));
      TestBed.inject(FiltroBuscaService).lembrar(lembrado);
      const harness = await RouterTestingHarness.create();
      await harness.navigateByUrl('/caronas');
      harness.detectChanges();
      await harness.fixture.whenStable();
      for (const bloco of await harness.fixture.getDeferBlocks()) {
        await bloco.render(DeferBlockState.Complete);
      }
      harness.detectChanges();
      return telaDaBusca(harness);
    }

    function marcados(raiz: HTMLElement): string[] {
      return Array.from(raiz.querySelectorAll<HTMLInputElement>('input[type="radio"]'))
        .filter((radio) => radio.checked)
        .map((radio) => radio.closest('label')?.textContent?.trim() ?? '');
    }

    it('o sentido e o bairro lembrados vêm marcados, a busca já é feita com eles e o resultado aparece', async () => {
      const raiz = await abrirComLembrado(
        { direction: 'return', neighborhoodId: '1' },
        OFERTAS_DO_CENTRO,
      );

      expect(marcados(raiz)).toEqual(['Volta']);
      const bairro = raiz.querySelector<HTMLSelectElement>('select')!;
      expect(bairro.value).toBe('1');
      expect(bairro.selectedOptions[0]?.textContent?.trim()).toBe('Centro');
      expect(buscar).toHaveBeenCalledTimes(1);
      expect(buscar).toHaveBeenLastCalledWith({ direction: 'return', neighborhoodId: '1' });
      expect(raiz.textContent).not.toContain('Escolha um bairro para ver as caronas.');
      expect(raiz.querySelectorAll('app-ride-offer-card')).toHaveLength(4);
    });

    it('um bairro lembrado que não existe mais abre como no CA4, sem buscar', async () => {
      const raiz = await abrirComLembrado({ direction: 'return', neighborhoodId: '99' });

      expect(marcados(raiz)).toEqual(['Ida']);
      const bairro = raiz.querySelector<HTMLSelectElement>('select')!;
      expect(bairro.value).toBe('');
      expect(bairro.selectedOptions[0]?.textContent?.trim()).toBe('Selecione');
      expect(raiz.textContent).toContain('Escolha um bairro para ver as caronas.');
      expect(raiz.querySelectorAll('app-ride-offer-card')).toHaveLength(0);
      expect(buscar).not.toHaveBeenCalled();
      expect(filtroLembrado(), 'a lembrança do bairro que não existe mais').toBeNull();
    });
  });

  describe('CA7: os bairros chegam depois de a busca abrir', () => {
    let harness: RouterTestingHarness;
    let bairros$: Subject<Neighborhood[]>;

    // Abre /caronas com a lista de bairros ainda a caminho: ela só chega com chegarBairros().
    async function abrir(lembrado?: FiltroBusca): Promise<void> {
      configurar(true);
      bairros$ = new Subject<Neighborhood[]>();
      listar.mockReturnValue(bairros$);
      if (lembrado) {
        TestBed.inject(FiltroBuscaService).lembrar(lembrado);
      }
      harness = await RouterTestingHarness.create();
      await harness.navigateByUrl('/caronas');
      await atualizar();
    }

    async function atualizar(): Promise<void> {
      harness.detectChanges();
      await harness.fixture.whenStable();
      harness.detectChanges();
    }

    // Cada emissão é uma lista nova (outra referência), como numa nova resposta do servidor.
    async function chegarBairros(lista: Neighborhood[] = BAIRROS): Promise<void> {
      bairros$.next([...lista]);
      await atualizar();
    }

    function raiz(): HTMLElement {
      return telaDaBusca(harness);
    }

    function sentidoMarcado(): string[] {
      return Array.from(raiz().querySelectorAll<HTMLInputElement>('input[type="radio"]'))
        .filter((radio) => radio.checked)
        .map((radio) => radio.closest('label')?.textContent?.trim() ?? '');
    }

    function bairroMarcado(): string {
      return raiz().querySelector<HTMLSelectElement>('select')!.value;
    }

    async function escolherSentido(rotulo: string): Promise<void> {
      const label = Array.from(raiz().querySelectorAll('label')).find(
        (l) => l.textContent?.trim() === rotulo,
      );
      label!.querySelector<HTMLInputElement>('input[type="radio"]')!.click();
      await atualizar();
    }

    async function escolherBairro(id: string): Promise<void> {
      const bairro = raiz().querySelector<HTMLSelectElement>('select')!;
      bairro.value = id;
      bairro.dispatchEvent(new Event('change'));
      await atualizar();
    }

    it('com um filtro lembrado, nada é buscado nem esquecido antes da lista; quando ela chega, o filtro lembrado vem marcado e a busca é feita com ele', async () => {
      await abrir({ direction: 'return', neighborhoodId: '1' });

      expect(buscar).not.toHaveBeenCalled();
      expect(bairroMarcado()).toBe('');
      expect(filtroLembrado(), 'a lembrança antes da lista chegar').toEqual({
        direction: 'return',
        neighborhoodId: '1',
      });

      await chegarBairros();

      expect(sentidoMarcado()).toEqual(['Volta']);
      expect(bairroMarcado()).toBe('1');
      expect(buscar).toHaveBeenCalledTimes(1);
      expect(buscar).toHaveBeenLastCalledWith({ direction: 'return', neighborhoodId: '1' });
      expect(filtroLembrado()).toEqual({ direction: 'return', neighborhoodId: '1' });
    });

    it('o sentido que o carona marca antes de a lista chegar continua marcado quando ela chega, e quando ela chega de novo', async () => {
      await abrir({ direction: 'outbound', neighborhoodId: '1' });

      await escolherSentido('Volta');
      await chegarBairros();

      expect(sentidoMarcado()).toEqual(['Volta']);
      expect(bairroMarcado()).toBe('1');
      expect(buscar).toHaveBeenLastCalledWith({ direction: 'return', neighborhoodId: '1' });

      await chegarBairros();

      expect(sentidoMarcado()).toEqual(['Volta']);
      expect(bairroMarcado()).toBe('1');
      expect(buscar).toHaveBeenCalledTimes(1);
    });

    it('uma nova chegada da lista não apaga o filtro que o carona escolheu', async () => {
      await abrir();
      await chegarBairros();
      await escolherBairro('2');
      await escolherSentido('Volta');
      const buscasAntes = buscar.mock.calls.length;

      await chegarBairros();

      expect(sentidoMarcado()).toEqual(['Volta']);
      expect(bairroMarcado()).toBe('2');
      expect(buscar).toHaveBeenCalledTimes(buscasAntes);
      expect(filtroLembrado()).toEqual({ direction: 'return', neighborhoodId: '2' });
    });

    it('uma nova lista sem o bairro lembrado na abertura não apaga o filtro escolhido depois, nem a lembrança dele', async () => {
      await abrir({ direction: 'return', neighborhoodId: '1' });
      await chegarBairros();
      await escolherBairro('2');

      await chegarBairros(BAIRROS.filter((neighborhood) => neighborhood.id !== '1'));

      expect(sentidoMarcado()).toEqual(['Volta']);
      expect(bairroMarcado()).toBe('2');
      expect(filtroLembrado()).toEqual({ direction: 'return', neighborhoodId: '2' });
    });

    it('um bairro lembrado que não existe mais só é esquecido quando a lista chega, e a busca abre como no CA4', async () => {
      await abrir({ direction: 'return', neighborhoodId: '99' });

      expect(filtroLembrado(), 'a lembrança antes da lista chegar').toEqual({
        direction: 'return',
        neighborhoodId: '99',
      });

      await chegarBairros();

      expect(filtroLembrado()).toBeNull();
      expect(sentidoMarcado()).toEqual(['Ida']);
      expect(bairroMarcado()).toBe('');
      expect(raiz().textContent).toContain('Escolha um bairro para ver as caronas.');
      expect(buscar).not.toHaveBeenCalled();
    });

    describe('CA9: enquanto os bairros não chegam, avisa "Carregando caronas…"', () => {
      it('sem filtro lembrado, aparece o aviso e não o texto do CA4; quando a lista chega, o aviso some e a tela fica como no CA4', async () => {
        await abrir();

        expect(raiz().textContent).toContain(CARREGANDO);
        expect(raiz().textContent).not.toContain('Escolha um bairro para ver as caronas.');
        expect(sentidoMarcado()).toEqual(['Ida']);
        expect(bairroMarcado()).toBe('');

        await chegarBairros();

        expect(raiz().textContent).not.toContain(CARREGANDO);
        expect(raiz().textContent).toContain('Escolha um bairro para ver as caronas.');
        expect(sentidoMarcado()).toEqual(['Ida']);
        const bairro = raiz().querySelector<HTMLSelectElement>('select')!;
        expect(bairro.value).toBe('');
        expect(bairro.selectedOptions[0]?.textContent?.trim()).toBe('Selecione');
        expect(raiz().querySelectorAll('app-ride-offer-card')).toHaveLength(0);
        expect(buscar).not.toHaveBeenCalled();
      });

      it('com filtro lembrado, aparece o aviso e não o texto do CA4, sem mexer no filtro; quando a lista chega, o aviso some, o filtro lembrado vem marcado e a busca é feita', async () => {
        await abrir({ direction: 'return', neighborhoodId: '1' });

        expect(raiz().textContent).toContain(CARREGANDO);
        expect(raiz().textContent).not.toContain('Escolha um bairro para ver as caronas.');
        // O filtro lembrado só é aplicado quando a lista chega (CA7): até lá, nada muda nele.
        expect(sentidoMarcado()).toEqual(['Ida']);
        expect(bairroMarcado()).toBe('');
        expect(buscar).not.toHaveBeenCalled();

        await chegarBairros();

        expect(raiz().textContent).not.toContain(CARREGANDO);
        expect(raiz().textContent).not.toContain('Escolha um bairro para ver as caronas.');
        expect(sentidoMarcado()).toEqual(['Volta']);
        expect(bairroMarcado()).toBe('1');
        expect(buscar).toHaveBeenCalledTimes(1);
        expect(buscar).toHaveBeenLastCalledWith({ direction: 'return', neighborhoodId: '1' });
        // A busca devolve lista vazia por padrão (configurar).
        expect(raiz().textContent).toContain('Nenhuma carona encontrada');
      });
    });
  });

  describe('CA8: o servidor não responde ao carregar os bairros', () => {
    let harness: RouterTestingHarness;

    // Abre /caronas com a primeira chamada de listar falhando; as seguintes trazem os bairros.
    async function abrir(lembrado?: FiltroBusca): Promise<void> {
      configurar(true);
      listar.mockReturnValueOnce(semResposta());
      if (lembrado) {
        TestBed.inject(FiltroBuscaService).lembrar(lembrado);
      }
      harness = await RouterTestingHarness.create();
      await harness.navigateByUrl('/caronas');
      await atualizar();
    }

    async function atualizar(): Promise<void> {
      harness.detectChanges();
      await harness.fixture.whenStable();
      harness.detectChanges();
    }

    function raiz(): HTMLElement {
      return telaDaBusca(harness);
    }

    function texto(elemento: Element | null | undefined): string {
      return (elemento?.textContent ?? '').replace(/\s+/g, ' ').trim();
    }

    function sentidoMarcado(): string[] {
      return Array.from(raiz().querySelectorAll<HTMLInputElement>('input[type="radio"]'))
        .filter((radio) => radio.checked)
        .map((radio) => texto(radio.closest('label')));
    }

    function botao(rotulo: string): HTMLButtonElement | undefined {
      return Array.from(raiz().querySelectorAll<HTMLButtonElement>('button')).find(
        (b) => texto(b) === rotulo,
      );
    }

    async function tocar(rotulo: string): Promise<void> {
      const alvo = botao(rotulo);
      expect(alvo, `botão "${rotulo}"`).toBeTruthy();
      alvo!.click();
      await atualizar();
    }

    it('a busca abre com o aviso e "Tentar novamente", sem quebrar, e o sentido que o carona marca continua marcado', async () => {
      await abrir();

      expect(texto(raiz())).toContain(AVISO_DE_FALHA);
      expect(botao('Tentar novamente')?.type).toBe('button');
      expect(texto(raiz())).not.toContain('Escolha um bairro para ver as caronas.');
      // A falha não é espera: a lista não vai chegar sem o "Tentar novamente" (CA9).
      expect(texto(raiz())).not.toContain(CARREGANDO);
      const bairro = raiz().querySelector<HTMLSelectElement>('select')!;
      expect(Array.from(bairro.options).map(texto)).toEqual(['Selecione']);

      const volta = Array.from(raiz().querySelectorAll('label')).find((l) => texto(l) === 'Volta');
      volta!.querySelector<HTMLInputElement>('input[type="radio"]')!.click();
      await atualizar();

      expect(sentidoMarcado()).toEqual(['Volta']);
      expect(texto(raiz())).toContain(AVISO_DE_FALHA);
      expect(buscar).not.toHaveBeenCalled();
    });

    it('a lembrança do filtro continua; "Tentar novamente" carrega os bairros, o aviso some e o filtro lembrado vem marcado e busca', async () => {
      await abrir({ direction: 'return', neighborhoodId: '1' });

      expect(filtroLembrado()).toEqual({ direction: 'return', neighborhoodId: '1' });
      expect(listar).toHaveBeenCalledTimes(1);

      await tocar('Tentar novamente');

      expect(listar).toHaveBeenCalledTimes(2);
      expect(texto(raiz())).not.toContain(AVISO_DE_FALHA);
      expect(botao('Tentar novamente')).toBeUndefined();
      expect(sentidoMarcado()).toEqual(['Volta']);
      expect(raiz().querySelector<HTMLSelectElement>('select')!.value).toBe('1');
      expect(buscar).toHaveBeenCalledTimes(1);
      expect(buscar).toHaveBeenLastCalledWith({ direction: 'return', neighborhoodId: '1' });
      expect(filtroLembrado()).toEqual({ direction: 'return', neighborhoodId: '1' });
    });

    describe('CA9: "Tentar novamente" também passa pela espera pelos bairros', () => {
      // A próxima chamada de listar fica pendente até o teste entregar a lista (ou a falha).
      function bairrosPendentes(): Subject<Neighborhood[]> {
        const bairros$ = new Subject<Neighborhood[]>();
        listar.mockReturnValueOnce(bairros$);
        return bairros$;
      }

      async function chegarBairros(bairros$: Subject<Neighborhood[]>): Promise<void> {
        bairros$.next([...BAIRROS]);
        bairros$.complete();
        await atualizar();
      }

      it('sem filtro lembrado, o aviso de falha dá lugar ao "Carregando caronas…"; quando a lista chega, o aviso some e a tela fica como no CA4', async () => {
        await abrir();
        const bairros$ = bairrosPendentes();

        await tocar('Tentar novamente');

        expect(listar).toHaveBeenCalledTimes(2);
        expect(texto(raiz())).toContain(CARREGANDO);
        expect(texto(raiz())).not.toContain(AVISO_DE_FALHA);
        expect(botao('Tentar novamente')).toBeUndefined();
        expect(texto(raiz())).not.toContain('Escolha um bairro para ver as caronas.');
        expect(sentidoMarcado()).toEqual(['Ida']);
        expect(raiz().querySelector<HTMLSelectElement>('select')!.value).toBe('');

        await chegarBairros(bairros$);

        expect(texto(raiz())).not.toContain(CARREGANDO);
        expect(texto(raiz())).not.toContain(AVISO_DE_FALHA);
        expect(texto(raiz())).toContain('Escolha um bairro para ver as caronas.');
        expect(sentidoMarcado()).toEqual(['Ida']);
        const bairro = raiz().querySelector<HTMLSelectElement>('select')!;
        expect(bairro.value).toBe('');
        expect(bairro.selectedOptions[0]?.textContent?.trim()).toBe('Selecione');
        expect(raiz().querySelectorAll('app-ride-offer-card')).toHaveLength(0);
        expect(buscar).not.toHaveBeenCalled();
      });

      it('com filtro lembrado, o aviso de falha dá lugar ao "Carregando caronas…" sem mexer no filtro nem na lembrança; quando a lista chega, o filtro lembrado vem marcado e a busca é feita', async () => {
        await abrir({ direction: 'return', neighborhoodId: '1' });
        const bairros$ = bairrosPendentes();

        await tocar('Tentar novamente');

        expect(texto(raiz())).toContain(CARREGANDO);
        expect(texto(raiz())).not.toContain(AVISO_DE_FALHA);
        expect(texto(raiz())).not.toContain('Escolha um bairro para ver as caronas.');
        // O filtro lembrado só é aplicado quando a lista chega (CA7): até lá, nada muda nele.
        expect(sentidoMarcado()).toEqual(['Ida']);
        expect(raiz().querySelector<HTMLSelectElement>('select')!.value).toBe('');
        expect(buscar).not.toHaveBeenCalled();
        expect(filtroLembrado(), 'a lembrança durante a espera').toEqual({
          direction: 'return',
          neighborhoodId: '1',
        });

        await chegarBairros(bairros$);

        expect(texto(raiz())).not.toContain(CARREGANDO);
        expect(texto(raiz())).not.toContain(AVISO_DE_FALHA);
        expect(sentidoMarcado()).toEqual(['Volta']);
        expect(raiz().querySelector<HTMLSelectElement>('select')!.value).toBe('1');
        expect(buscar).toHaveBeenCalledTimes(1);
        expect(buscar).toHaveBeenLastCalledWith({ direction: 'return', neighborhoodId: '1' });
        // A busca devolve lista vazia por padrão (configurar).
        expect(texto(raiz())).toContain('Nenhuma carona encontrada');
        expect(filtroLembrado()).toEqual({ direction: 'return', neighborhoodId: '1' });
      });

      it('se a nova tentativa também falha, volta o aviso de falha com "Tentar novamente", e a lembrança continua', async () => {
        await abrir({ direction: 'return', neighborhoodId: '1' });
        const bairros$ = bairrosPendentes();
        await tocar('Tentar novamente');
        expect(texto(raiz())).toContain(CARREGANDO);

        bairros$.error(new FalhaDeRedeError());
        await atualizar();

        expect(texto(raiz())).toContain(AVISO_DE_FALHA);
        expect(botao('Tentar novamente')?.type).toBe('button');
        expect(texto(raiz())).not.toContain(CARREGANDO);
        expect(buscar).not.toHaveBeenCalled();
        expect(filtroLembrado()).toEqual({ direction: 'return', neighborhoodId: '1' });
      });
    });
  });

  describe('com sessão e a busca aberta', () => {
    let harness: RouterTestingHarness;
    let raiz: HTMLElement;

    beforeEach(async () => {
      configurar(true);
      harness = await RouterTestingHarness.create();
      await harness.navigateByUrl('/caronas');
      await atualizar();
      raiz = telaDaBusca(harness);
    });

    async function atualizar(): Promise<void> {
      harness.detectChanges();
      await harness.fixture.whenStable();
      harness.detectChanges();
    }

    async function escolherBairro(nome: string): Promise<void> {
      const bairro = raiz.querySelector<HTMLSelectElement>('select');
      const opcao = Array.from(bairro!.options).find((o) => o.textContent?.trim() === nome);
      expect(opcao, `opção "${nome}"`).toBeTruthy();
      bairro!.value = opcao!.value;
      bairro!.dispatchEvent(new Event('change'));
      await atualizar();
    }

    async function escolherSentido(rotulo: string): Promise<void> {
      const label = Array.from(raiz.querySelectorAll('label')).find(
        (l) => l.textContent?.trim() === rotulo,
      );
      const radio = label?.querySelector<HTMLInputElement>('input[type="radio"]');
      expect(radio, `rádio "${rotulo}"`).toBeTruthy();
      radio!.click();
      await atualizar();
    }

    // O texto que o usuário lê, com os espaços normalizados (não depende do layout).
    function texto(elemento: Element | null | undefined): string {
      return (elemento?.textContent ?? '').replace(/\s+/g, ' ').trim();
    }

    // Os blocos @defer da tela terminam de carregar (o código do cartão chegou).
    async function carregarResultado(): Promise<void> {
      for (const bloco of await harness.fixture.getDeferBlocks()) {
        await bloco.render(DeferBlockState.Complete);
      }
      await atualizar();
    }

    // O sentido marcado no filtro, pelo rótulo do rádio.
    function sentidoMarcado(): string[] {
      return Array.from(raiz.querySelectorAll<HTMLInputElement>('input[type="radio"]'))
        .filter((radio) => radio.checked)
        .map((radio) => texto(radio.closest('label')));
    }

    // Um botão da tela pelo texto que ele mostra.
    function botao(rotulo: string): HTMLButtonElement | undefined {
      return Array.from(raiz.querySelectorAll<HTMLButtonElement>('button')).find(
        (b) => texto(b) === rotulo,
      );
    }

    async function tocar(rotulo: string): Promise<void> {
      const alvo = botao(rotulo);
      expect(alvo, `botão "${rotulo}"`).toBeTruthy();
      alvo!.click();
      await atualizar();
    }

    describe('CA5: o resultado se atualiza na hora, sem botão de confirmar', () => {
      it('sem bairro não busca; escolher um bairro busca com o sentido e o bairro, e o aviso para escolher o bairro some', async () => {
        expect(buscar).not.toHaveBeenCalled();

        await escolherBairro('Centro');

        expect(buscar).toHaveBeenCalledTimes(1);
        expect(buscar).toHaveBeenLastCalledWith({ direction: 'outbound', neighborhoodId: '1' });
        expect(raiz.textContent).not.toContain('Escolha um bairro para ver as caronas.');
        expect(raiz.querySelector('button[type="submit"]')).toBeNull();
      });

      it('trocar o sentido e depois o bairro busca de novo, cada vez com o filtro novo', async () => {
        await escolherBairro('Centro');
        await escolherSentido('Volta');

        expect(buscar).toHaveBeenCalledTimes(2);
        expect(buscar).toHaveBeenLastCalledWith({ direction: 'return', neighborhoodId: '1' });

        await escolherBairro('Vila Nova');

        expect(buscar).toHaveBeenCalledTimes(3);
        expect(buscar).toHaveBeenLastCalledWith({ direction: 'return', neighborhoodId: '2' });
      });
    });

    describe('CA1: o resultado aparece agrupado pelos 3 pontos do bairro, em cartões', () => {
      // Cada ponto do resultado, na ordem da tela: o grupo é achado pelo rótulo acessível
      // (aria-labelledby aponta para o título do ponto), não pela posição do título no DOM.
      function pontosDoResultado(): { ponto: string; cartoes: string[]; vazio: boolean }[] {
        return Array.from(raiz.querySelectorAll('section[aria-labelledby]')).map((grupo) => {
          const titulo = raiz.querySelector(`[id="${grupo.getAttribute('aria-labelledby')}"]`);
          return {
            ponto: texto(titulo),
            cartoes: Array.from(grupo.querySelectorAll('app-ride-offer-card')).map(texto),
            vazio: texto(grupo).includes('Nenhuma carona neste ponto.'),
          };
        });
      }

      // Os cartões de um ponto, na ordem da tela: cada um mostra as informações esperadas
      // (motorista, horário, vagas), procuradas como texto contido no cartão.
      function conferirCartoes(cartoes: string[], esperados: string[][]): void {
        expect(cartoes).toHaveLength(esperados.length);
        esperados.forEach((informacoes, posicao) => {
          for (const informacao of informacoes) {
            expect(cartoes[posicao], `cartão ${posicao + 1}`).toContain(informacao);
          }
        });
      }

      it('num bairro com ofertas, mostra só os 3 pontos dele na ordem, cada um com os seus cartões em ordem de horário, e o ponto sem oferta avisa', async () => {
        buscar.mockReturnValue(of(OFERTAS_DO_CENTRO));

        await escolherBairro('Centro');
        expect(await harness.fixture.getDeferBlocks(), 'blocos @defer').toHaveLength(1);
        await carregarResultado();

        expect(raiz.querySelectorAll('app-ride-offer-card')).toHaveLength(4);
        const pontos = pontosDoResultado();
        expect(pontos.map(({ ponto }) => ponto)).toEqual([
          'Praça central',
          'Igreja matriz',
          'Terminal central',
        ]);
        const [praca, igreja, terminal] = pontos;

        conferirCartoes(praca.cartoes, [
          ['motorista12@alunos.utfpr.edu.br', '01/12 às 07:15', '1 vaga'],
          ['motorista14@alunos.utfpr.edu.br', '01/12 às 08:00', '3 vagas'],
        ]);
        expect(praca.vazio).toBe(false);

        conferirCartoes(igreja.cartoes, [
          ['motorista11@alunos.utfpr.edu.br', '01/12 às 07:00', '3 vagas'],
          ['motorista13@alunos.utfpr.edu.br', '01/12 às 07:30', '2 vagas'],
        ]);
        expect(igreja.vazio).toBe(false);

        conferirCartoes(terminal.cartoes, []);
        expect(terminal.vazio).toBe(true);
      });
    });

    describe('CA2: num bairro sem ofertas no sentido escolhido, avisa "Nenhuma carona encontrada" com os atalhos', () => {
      // A busca devolve lista vazia por padrão (configurar).

      it('aparece só a mensagem com os atalhos, sem os 3 pontos', async () => {
        await escolherBairro('Centro');
        await carregarResultado();

        expect(texto(raiz)).toContain('Nenhuma carona encontrada');
        expect(raiz.querySelectorAll('section[aria-labelledby]')).toHaveLength(0);
        expect(texto(raiz)).not.toContain('Nenhuma carona neste ponto.');
        for (const ponto of ['Praça central', 'Igreja matriz', 'Terminal central']) {
          expect(texto(raiz)).not.toContain(ponto);
        }
        expect(botao('Ver a Volta')?.type).toBe('button');
        expect(botao('Limpar filtro')?.type).toBe('button');
      });

      it('"Ver a Volta" troca para Volta, mantém o bairro e busca de novo; em Volta o atalho vira "Ver a Ida"', async () => {
        await escolherBairro('Centro');
        await carregarResultado();

        await tocar('Ver a Volta');
        await carregarResultado();

        expect(buscar).toHaveBeenCalledTimes(2);
        expect(buscar).toHaveBeenLastCalledWith({ direction: 'return', neighborhoodId: '1' });
        expect(sentidoMarcado()).toEqual(['Volta']);
        expect(raiz.querySelector<HTMLSelectElement>('select')!.value).toBe('1');
        expect(texto(raiz)).toContain('Nenhuma carona encontrada');
        expect(botao('Ver a Volta')).toBeUndefined();

        await tocar('Ver a Ida');
        await carregarResultado();

        expect(buscar).toHaveBeenCalledTimes(3);
        expect(buscar).toHaveBeenLastCalledWith({ direction: 'outbound', neighborhoodId: '1' });
        expect(sentidoMarcado()).toEqual(['Ida']);
        expect(botao('Ver a Volta')).toBeTruthy();
      });

      it('"Limpar filtro" volta ao estado do CA4: "Ida" marcado, o bairro em "Selecione" e o aviso para escolher o bairro', async () => {
        await escolherBairro('Centro');
        await escolherSentido('Volta');
        await carregarResultado();
        const buscasAntes = buscar.mock.calls.length;

        await tocar('Limpar filtro');

        expect(sentidoMarcado()).toEqual(['Ida']);
        const bairro = raiz.querySelector<HTMLSelectElement>('select')!;
        expect(bairro.value).toBe('');
        expect(texto(bairro.selectedOptions[0])).toBe('Selecione');
        expect(texto(raiz)).toContain('Escolha um bairro para ver as caronas.');
        expect(texto(raiz)).not.toContain('Nenhuma carona encontrada');
        expect(raiz.querySelectorAll('app-ride-offer-card')).toHaveLength(0);
        expect(buscar).toHaveBeenCalledTimes(buscasAntes);
      });
    });

    describe('CA6: tocar num cartão abre os detalhes da oferta', () => {
      it('leva a /ofertas/<id> e abre a tela de detalhes da US01 com aquela oferta', async () => {
        buscar.mockReturnValue(of(OFERTAS_DO_CENTRO));
        await escolherBairro('Centro');
        await carregarResultado();

        const cartao = Array.from(raiz.querySelectorAll('app-ride-offer-card')).find((c) =>
          texto(c).includes('motorista13@alunos.utfpr.edu.br'),
        );
        const alvo = cartao?.querySelector<HTMLButtonElement>('button');
        expect(alvo, 'cartão da oferta 13').toBeTruthy();
        alvo!.click();
        await atualizar();

        expect(TestBed.inject(Router).url).toBe('/ofertas/13');
        const detalhes = harness.routeNativeElement?.querySelector('app-ride-offer-detail');
        expect(detalhes, 'tela de detalhes').toBeTruthy();
        expect(buscarPorId).toHaveBeenCalledWith('13');
        expect(texto(detalhes)).toContain('Oferta de carona');
        expect(texto(detalhes)).toContain('Igreja matriz');
        expect(harness.routeNativeElement?.querySelector('app-ride-search')).toBeNull();
      });
    });

    describe('CA7: o último filtro fica lembrado neste navegador', () => {
      it('sem bairro não lembra nada; escolher o bairro e depois trocar o sentido lembra cada filtro novo', async () => {
        expect(filtroLembrado()).toBeNull();

        await escolherBairro('Centro');
        expect(filtroLembrado()).toEqual({ direction: 'outbound', neighborhoodId: '1' });

        await escolherSentido('Volta');
        expect(filtroLembrado()).toEqual({ direction: 'return', neighborhoodId: '1' });

        await escolherBairro('Vila Nova');
        expect(filtroLembrado()).toEqual({ direction: 'return', neighborhoodId: '2' });
      });

      it('"Limpar filtro" apaga a lembrança, e ela continua apagada', async () => {
        await escolherBairro('Centro');
        await carregarResultado();
        expect(filtroLembrado()).not.toBeNull();

        await tocar('Limpar filtro');
        await atualizar();

        expect(filtroLembrado()).toBeNull();
      });

      it('sair da busca e voltar abre com o último filtro marcado e busca com ele', async () => {
        await escolherBairro('Vila Nova');
        await escolherSentido('Volta');

        await harness.navigateByUrl('/inicio');
        await atualizar();
        expect(harness.routeNativeElement?.querySelector('app-ride-search')).toBeNull();
        buscar.mockClear();

        await harness.navigateByUrl('/caronas');
        await atualizar();
        raiz = telaDaBusca(harness);

        expect(sentidoMarcado()).toEqual(['Volta']);
        expect(raiz.querySelector<HTMLSelectElement>('select')!.value).toBe('2');
        expect(buscar).toHaveBeenCalledTimes(1);
        expect(buscar).toHaveBeenLastCalledWith({ direction: 'return', neighborhoodId: '2' });
      });
    });

    describe('CA8: o servidor não responde ao buscar as ofertas', () => {
      beforeEach(() => buscar.mockReturnValue(semResposta()));

      it('aparece o aviso com "Tentar novamente", o filtro continua marcado e lembrado, e nenhum resultado aparece', async () => {
        await escolherBairro('Centro');
        await escolherSentido('Volta');
        await carregarResultado();

        expect(texto(raiz)).toContain(AVISO_DE_FALHA);
        expect(botao('Tentar novamente')?.type).toBe('button');
        expect(sentidoMarcado()).toEqual(['Volta']);
        expect(raiz.querySelector<HTMLSelectElement>('select')!.value).toBe('1');
        expect(filtroLembrado()).toEqual({ direction: 'return', neighborhoodId: '1' });
        expect(texto(raiz)).not.toContain('Nenhuma carona encontrada');
        expect(texto(raiz)).not.toContain('Escolha um bairro para ver as caronas.');
        expect(raiz.querySelectorAll('section[aria-labelledby]')).toHaveLength(0);
        expect(raiz.querySelectorAll('app-ride-offer-card')).toHaveLength(0);
      });

      it('"Tentar novamente" busca de novo com o mesmo filtro, sem recarregar os bairros, e o resultado aparece', async () => {
        await escolherBairro('Centro');
        const buscasAntes = buscar.mock.calls.length;
        buscar.mockReturnValue(of(OFERTAS_DO_CENTRO));

        await tocar('Tentar novamente');
        await carregarResultado();

        expect(buscar).toHaveBeenCalledTimes(buscasAntes + 1);
        expect(buscar).toHaveBeenLastCalledWith({ direction: 'outbound', neighborhoodId: '1' });
        expect(listar).toHaveBeenCalledTimes(1);
        expect(texto(raiz)).not.toContain(AVISO_DE_FALHA);
        expect(botao('Tentar novamente')).toBeUndefined();
        expect(sentidoMarcado()).toEqual(['Ida']);
        expect(raiz.querySelector<HTMLSelectElement>('select')!.value).toBe('1');
        expect(raiz.querySelectorAll('app-ride-offer-card')).toHaveLength(4);
        expect(filtroLembrado()).toEqual({ direction: 'outbound', neighborhoodId: '1' });
      });

      it('depois de uma falha, a busca continua viva: trocar o filtro busca de novo e o resultado aparece', async () => {
        await escolherBairro('Centro');
        expect(texto(raiz)).toContain(AVISO_DE_FALHA);
        buscar.mockReturnValue(of([]));

        await escolherSentido('Volta');
        await carregarResultado();

        expect(buscar).toHaveBeenLastCalledWith({ direction: 'return', neighborhoodId: '1' });
        expect(texto(raiz)).not.toContain(AVISO_DE_FALHA);
        expect(texto(raiz)).toContain('Nenhuma carona encontrada');
      });
    });

    describe('CA9: enquanto o servidor não responde, avisa "Carregando caronas…"', () => {
      // A próxima busca fica pendente até o teste entregar a resposta (responder).
      function buscaPendente(): Subject<RideOffer[]> {
        const resposta$ = new Subject<RideOffer[]>();
        buscar.mockReturnValue(resposta$);
        return resposta$;
      }

      async function responder(resposta$: Subject<RideOffer[]>, ofertas: RideOffer[]) {
        resposta$.next(ofertas);
        resposta$.complete();
        await atualizar();
      }

      it('com a busca pendente aparece o aviso, e não "Nenhuma carona encontrada" nem o resultado; quando a resposta chega, o aviso some', async () => {
        const resposta$ = buscaPendente();

        await escolherBairro('Centro');

        expect(buscar).toHaveBeenLastCalledWith({ direction: 'outbound', neighborhoodId: '1' });
        expect(texto(raiz)).toContain(CARREGANDO);
        expect(texto(raiz)).not.toContain('Nenhuma carona encontrada');
        expect(texto(raiz)).not.toContain('Escolha um bairro para ver as caronas.');
        expect(raiz.querySelectorAll('section[aria-labelledby]')).toHaveLength(0);
        // O aviso é da espera pelo servidor, e não do @defer que espera o código do cartão.
        expect(await harness.fixture.getDeferBlocks(), 'blocos @defer').toHaveLength(0);

        await responder(resposta$, OFERTAS_DO_CENTRO);
        await carregarResultado();

        expect(texto(raiz)).not.toContain(CARREGANDO);
        expect(raiz.querySelectorAll('app-ride-offer-card')).toHaveLength(4);
      });

      it('com "Nenhuma carona encontrada" na tela, trocar o filtro mostra o aviso no lugar dela até a nova resposta chegar', async () => {
        await escolherBairro('Centro');
        await carregarResultado();
        expect(texto(raiz)).toContain('Nenhuma carona encontrada');
        const resposta$ = buscaPendente();

        await escolherSentido('Volta');

        expect(buscar).toHaveBeenLastCalledWith({ direction: 'return', neighborhoodId: '1' });
        expect(texto(raiz)).toContain(CARREGANDO);
        expect(texto(raiz)).not.toContain('Nenhuma carona encontrada');
        expect(botao('Ver a Ida')).toBeUndefined();
        expect(botao('Limpar filtro')).toBeUndefined();

        await responder(resposta$, []);

        expect(texto(raiz)).not.toContain(CARREGANDO);
        expect(texto(raiz)).toContain('Nenhuma carona encontrada');
        expect(botao('Ver a Ida')?.type).toBe('button');
      });

      it('"Tentar novamente" também passa pela espera: o aviso de falha dá lugar ao "Carregando caronas…" até a resposta chegar', async () => {
        buscar.mockReturnValue(semResposta());
        await escolherBairro('Centro');
        expect(texto(raiz)).toContain(AVISO_DE_FALHA);
        const resposta$ = buscaPendente();

        await tocar('Tentar novamente');

        expect(texto(raiz)).toContain(CARREGANDO);
        expect(texto(raiz)).not.toContain(AVISO_DE_FALHA);
        expect(texto(raiz)).not.toContain('Nenhuma carona encontrada');

        await responder(resposta$, OFERTAS_DO_CENTRO);
        await carregarResultado();

        expect(texto(raiz)).not.toContain(CARREGANDO);
        expect(raiz.querySelectorAll('app-ride-offer-card')).toHaveLength(4);
      });
    });
  });
});
