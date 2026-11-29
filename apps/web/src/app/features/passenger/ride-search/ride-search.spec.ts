import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { routes } from '../../../app.routes';
import { Neighborhood } from '../../../core/models/neighborhood';
import { AuthService } from '../../../core/services/auth.service';
import { NeighborhoodService } from '../../../core/services/neighborhood.service';
import { RideOfferService } from '../../../core/services/ride-offer.service';

const BAIRROS: Neighborhood[] = [
  {
    id: '1',
    name: 'Centro',
    pickupPoints: [
      { id: '1', neighborhoodId: '1', label: 'Praça central', order: 1 },
      { id: '2', neighborhoodId: '1', label: 'Igreja matriz', order: 2 },
      { id: '3', neighborhoodId: '1', label: 'Terminal central', order: 3 },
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

// A busca devolve lista vazia: aqui só importa com que filtro ela é chamada.
let buscar: ReturnType<typeof vi.fn>;

function configurar(comSessao: boolean): void {
  buscar = vi.fn(() => of([]));
  TestBed.configureTestingModule({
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
      { provide: RideOfferService, useValue: { buscar } },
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

  describe('CA5: o resultado se atualiza na hora, sem botão de confirmar', () => {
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
});
