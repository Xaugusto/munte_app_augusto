import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { AuthService } from './core/services/auth.service';
import { Shell } from './shared/components/shell/shell';

const SESSAO = { email: 'fulano@alunos.utfpr.edu.br' };

function filhosDe(elemento: Element): string[] {
  return Array.from(elemento.children).map((filho) => filho.tagName.toLowerCase());
}

function caminhoDasRotasAtivas(): (string | undefined)[] {
  const caminho: (string | undefined)[] = [];
  let rota = TestBed.inject(Router).routerState.snapshot.root.firstChild;
  while (rota) {
    caminho.push(rota.routeConfig?.path);
    rota = rota.firstChild;
  }
  return caminho;
}

describe('App (App Shell)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        {
          provide: AuthService,
          useValue: {
            sessao: signal(SESSAO),
            autenticado: signal(true),
            restaurarSessao: () => Promise.resolve(),
          },
        },
      ],
    }).compileComponents();
  });

  async function abrir(url: string): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl(url);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('CA7: com as rotas reais, a tela Entrar abre no <main> da casca, que é a rota pai dela', async () => {
    const raiz = await abrir('/entrar');

    // O App só tem o <router-outlet>: a casca (Shell) entra pela rota pai das telas (ID18).
    expect(filhosDe(raiz)).toEqual(['router-outlet', 'app-shell']);
    expect(TestBed.inject(Router).routerState.snapshot.root.firstChild?.component).toBe(Shell);
    expect(caminhoDasRotasAtivas()).toEqual(['', 'entrar']);
    expect(raiz.querySelector('app-shell > main app-login')).toBeTruthy();
  });

  it('CA7: com as rotas reais e com sessão, a tela Início abre no <main> da casca, que é a rota pai dela', async () => {
    const raiz = await abrir('/inicio');

    expect(filhosDe(raiz)).toEqual(['router-outlet', 'app-shell']);
    expect(TestBed.inject(Router).routerState.snapshot.root.firstChild?.component).toBe(Shell);
    expect(caminhoDasRotasAtivas()).toEqual(['', 'inicio']);
    expect(raiz.querySelector('app-shell > main app-inicio')).toBeTruthy();
  });
});
