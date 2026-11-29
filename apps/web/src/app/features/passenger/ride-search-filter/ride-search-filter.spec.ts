import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Neighborhood } from '../../../core/models/neighborhood';
import { RideDirection } from '../../../core/models/ride-offer';
import { RideSearchFilter } from './ride-search-filter';

const BAIRROS: Neighborhood[] = [
  { id: '1', name: 'Centro', pickupPoints: [] },
  { id: '2', name: 'Vila Nova', pickupPoints: [] },
];

// O pai liga os seus signals ao filtro com [(…)], como faz a tela da busca (ID12).
@Component({
  imports: [RideSearchFilter],
  template: `
    <app-ride-search-filter
      [neighborhoods]="neighborhoods"
      [(direction)]="direction"
      [(neighborhoodId)]="neighborhoodId"
    />
  `,
})
class PaiDeTeste {
  readonly neighborhoods = BAIRROS;
  readonly direction = signal<RideDirection>('outbound');
  readonly neighborhoodId = signal('');
}

describe('RideSearchFilter (filtro da busca)', () => {
  let fixture: ComponentFixture<PaiDeTeste>;
  let raiz: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PaiDeTeste] }).compileComponents();
    fixture = TestBed.createComponent(PaiDeTeste);
    fixture.detectChanges();
    await fixture.whenStable();
    raiz = fixture.nativeElement as HTMLElement;
  });

  function radio(rotulo: string): HTMLInputElement {
    const label = Array.from(raiz.querySelectorAll('label')).find(
      (l) => l.textContent?.trim() === rotulo,
    );
    const campo = label?.querySelector<HTMLInputElement>('input[type="radio"]');
    expect(campo, `rádio "${rotulo}"`).toBeTruthy();
    return campo!;
  }

  function campoDoBairro(): HTMLSelectElement {
    const label = Array.from(raiz.querySelectorAll('label')).find(
      (l) => l.textContent?.trim() === 'Bairro',
    );
    const campo = raiz.querySelector<HTMLSelectElement>(`#${label?.htmlFor}`);
    expect(campo, 'campo do bairro').toBeTruthy();
    return campo!;
  }

  it('CA4: mostra o valor do pai: "Ida" marcado e o bairro em "Selecione"', () => {
    expect(radio('Ida').checked).toBe(true);
    expect(radio('Volta').checked).toBe(false);
    expect(campoDoBairro().value).toBe('');
    expect(campoDoBairro().selectedOptions[0]?.textContent?.trim()).toBe('Selecione');
  });

  it('ID12: escolher "Volta" atualiza o sentido ligado pelo pai', () => {
    radio('Volta').click();
    fixture.detectChanges();

    expect(fixture.componentInstance.direction()).toBe('return');
    expect(radio('Volta').checked).toBe(true);
    expect(radio('Ida').checked).toBe(false);
  });

  it('ID12: escolher um bairro atualiza o bairro ligado pelo pai', () => {
    const bairro = campoDoBairro();
    const opcao = Array.from(bairro.options).find((o) => o.textContent?.trim() === 'Vila Nova');
    expect(opcao, 'opção "Vila Nova"').toBeTruthy();

    bairro.value = opcao!.value;
    bairro.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(fixture.componentInstance.neighborhoodId()).toBe('2');
  });
});
