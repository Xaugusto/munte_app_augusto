import { signal } from '@angular/core';
import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { routes } from '../../../app.routes';
import { Neighborhood } from '../../../core/models/neighborhood';
import { RideOffer } from '../../../core/models/ride-offer';
import { AuthService } from '../../../core/services/auth.service';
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

function configurar(comSessao: boolean): void {
  buscar = vi.fn(() => of([]));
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
        },
      },
      { provide: NeighborhoodService, useValue: { listar: () => of(BAIRROS) } },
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

describe('RideSearch (tela da busca)', () => {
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
  });
});
