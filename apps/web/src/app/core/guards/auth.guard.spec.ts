import { computed, signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
  withComponentInputBinding,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { AuthService } from '../services/auth.service';
import { authGuard } from './auth.guard';

const SESSAO = { email: 'fulano@alunos.utfpr.edu.br' };
const ROTAS_PROTEGIDAS = ['/inicio', '/ofertas/nova', '/caronas', '/ofertas/7'];

interface OpcoesDaSessao {
  comSessao?: boolean;
  restauracao?: Promise<void>;
}

let autenticado: WritableSignal<boolean>;
let restaurarSessao: ReturnType<typeof vi.fn>;

function configurar({
  comSessao = false,
  restauracao = Promise.resolve(),
}: OpcoesDaSessao = {}): void {
  autenticado = signal(comSessao);
  restaurarSessao = vi.fn(() => restauracao);
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes, withComponentInputBinding()),
      {
        provide: AuthService,
        useValue: {
          sessao: computed(() => (autenticado() ? SESSAO : null)),
          autenticado: autenticado.asReadonly(),
          restaurarSessao,
        },
      },
    ],
  });
}

// Começa a execução do guard sem esperar a resposta, para o teste poder observar a espera.
function iniciarGuard(): Promise<boolean | UrlTree> {
  return Promise.resolve(
    TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    ),
  ) as Promise<boolean | UrlTree>;
}

describe('authGuard', () => {
  it('CA3/CA5: espera restaurarSessao() terminar antes de decidir e libera a rota com a sessão restaurada', async () => {
    let liberar!: () => void;
    const restauracao = new Promise<void>((resolve) => {
      liberar = resolve;
    });
    configurar({ comSessao: false, restauracao });

    let decidiu = false;
    const resultado = iniciarGuard().then((resposta) => {
      decidiu = true;
      return resposta;
    });

    await Promise.resolve();

    expect(restaurarSessao).toHaveBeenCalledTimes(1);
    expect(decidiu, 'o guard decidiu antes de restaurarSessao() terminar').toBe(false);

    autenticado.set(true);
    liberar();

    await expect(resultado).resolves.toBe(true);
    expect(decidiu).toBe(true);
  });

  it('CA3: com sessão restaurada, libera a rota (retorna true)', async () => {
    configurar({ comSessao: true });

    await expect(iniciarGuard()).resolves.toBe(true);
    expect(restaurarSessao).toHaveBeenCalledTimes(1);
  });

  it('CA5: sem sessão, bloqueia e devolve um UrlTree para /entrar', async () => {
    configurar({ comSessao: false });

    const resultado = await iniciarGuard();

    expect(restaurarSessao).toHaveBeenCalledTimes(1);
    expect(resultado).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(resultado as UrlTree)).toBe('/entrar');
  });

  it('CA3: com as rotas reais e com sessão, navegar para / leva à tela Início', async () => {
    configurar({ comSessao: true });
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/');

    expect(TestBed.inject(Router).url).toBe('/inicio');
    expect(harness.routeNativeElement?.textContent).toContain(
      'Você entrou como fulano@alunos.utfpr.edu.br',
    );
  });

  it('CA5: /entrar continua pública sem sessão', async () => {
    configurar({ comSessao: false });
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/entrar');

    expect(TestBed.inject(Router).url).toBe('/entrar');
  });

  it.each(ROTAS_PROTEGIDAS)(
    'CA5/CA8: sem sessão, abrir %s leva à tela Entrar',
    async (rota) => {
      configurar({ comSessao: false });
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl(rota);

      expect(restaurarSessao).toHaveBeenCalledTimes(1);
      expect(TestBed.inject(Router).url).toBe('/entrar');
    },
  );
});
