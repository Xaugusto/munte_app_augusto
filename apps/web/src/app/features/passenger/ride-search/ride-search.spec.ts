import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { routes } from '../../../app.routes';
import { Neighborhood } from '../../../core/models/neighborhood';
import { AuthService } from '../../../core/services/auth.service';
import { NeighborhoodService } from '../../../core/services/neighborhood.service';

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

function configurar(comSessao: boolean): void {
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
});
