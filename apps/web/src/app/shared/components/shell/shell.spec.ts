import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Shell } from './shell';

// Rota de teste local: shared/ não importa core/ nem features/ (docs/architecture.md seção 4).
// A prova de que a casca é a rota pai das telas reais fica no app.spec.ts.
@Component({
  selector: 'app-tela-teste',
  template: '<p>Conteúdo da tela de teste</p>',
})
class TelaTeste {}

describe('Shell (casca de navegação)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '', component: Shell, children: [{ path: 'x', component: TelaTeste }] }]),
      ],
    }).compileComponents();
  });

  async function abrirCasca(): Promise<HTMLElement> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/x');
    harness.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  }

  function filhosDe(elemento: Element): string[] {
    return Array.from(elemento.children).map((filho) => filho.tagName.toLowerCase());
  }

  it('CA7 (US12): mostra a tela da rota filha no <main>, entre o cabeçalho e o rodapé', async () => {
    const casca = await abrirCasca();

    expect(casca.tagName.toLowerCase()).toBe('app-shell');
    expect(filhosDe(casca)).toEqual(['app-header', 'main', 'app-footer']);
    expect(casca.querySelector('main app-tela-teste')?.textContent).toContain(
      'Conteúdo da tela de teste',
    );
  });

  it('ocupa a tela em coluna, com o <main> crescendo entre o cabeçalho e o rodapé', async () => {
    const casca = await abrirCasca();

    expect(casca.className.split(' ')).toEqual(
      expect.arrayContaining(['flex', 'min-h-screen', 'flex-col']),
    );
    expect(casca.querySelector('main')?.className.split(' ')).toContain('flex-1');
  });
});
