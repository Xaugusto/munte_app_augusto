import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { routes } from '../../../app.routes';
import {
  AuthService,
  FalhaAoConcluirAcessoError,
  LinkInvalidoError,
  Sessao,
} from '../../../core/services/auth.service';

const EMAIL = 'fulano@alunos.utfpr.edu.br';
const MENSAGEM_DE_FALHA =
  'Não foi possível concluir seu acesso. Verifique sua conexão e tente novamente.';
const MENSAGEM_DE_BLOQUEIO = 'e-mail não permitido ou link inválido';

describe('AuthCallback (conclusão do acesso)', () => {
  let confirmarAcesso: ReturnType<typeof vi.fn>;
  let sessao: ReturnType<typeof signal<Sessao | null>>;

  beforeEach(async () => {
    sessao = signal<Sessao | null>(null);
    confirmarAcesso = vi.fn(() => {
      sessao.set({ email: EMAIL });
      return of(undefined);
    });
    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        {
          provide: AuthService,
          useValue: {
            confirmarAcesso,
            sessao,
            autenticado: computed(() => sessao() !== null),
            restaurarSessao: () => Promise.resolve(),
          },
        },
      ],
    }).compileComponents();
  });

  function botaoTentarNovamente(raiz: HTMLElement | undefined): HTMLButtonElement | undefined {
    return Array.from(raiz?.querySelectorAll<HTMLButtonElement>('button') ?? []).find(
      (botao) => botao.textContent?.trim() === 'Tentar novamente',
    );
  }

  function linkSolicitarNovoLink(raiz: HTMLElement | undefined): HTMLAnchorElement | undefined {
    return Array.from(raiz?.querySelectorAll<HTMLAnchorElement>('a') ?? []).find(
      (link) => link.textContent?.trim() === 'Solicitar novo link',
    );
  }

  it('CA1/CA2: conclui sem parâmetro token e navega para /inicio com o e-mail real da sessão', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/auth/callback');
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(confirmarAcesso).toHaveBeenCalledOnce();
    expect(confirmarAcesso).toHaveBeenCalledWith();
    expect(TestBed.inject(Router).url).toBe('/inicio');
    expect(harness.routeNativeElement?.textContent).toContain(`Você entrou como ${EMAIL}`);
  });

  it('CA6: falha de comunicação mostra a mensagem de conclusão e permite tentar novamente', async () => {
    confirmarAcesso.mockReturnValueOnce(throwError(() => new FalhaAoConcluirAcessoError()));
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/auth/callback');
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(TestBed.inject(Router).url).toBe('/auth/callback');
    const raiz = harness.routeNativeElement as HTMLElement | undefined;
    expect(raiz?.querySelector('[role="alert"]')?.textContent?.trim()).toBe(MENSAGEM_DE_FALHA);
    expect(botaoTentarNovamente(raiz)?.textContent?.trim()).toBe('Tentar novamente');
    expect(linkSolicitarNovoLink(raiz)).toBeUndefined();
  });

  it('CA6: "Tentar novamente" conclui o acesso quando a comunicação volta', async () => {
    confirmarAcesso.mockReturnValueOnce(throwError(() => new FalhaAoConcluirAcessoError()));
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/auth/callback');
    await harness.fixture.whenStable();
    harness.detectChanges();

    confirmarAcesso.mockImplementationOnce(() => {
      sessao.set({ email: EMAIL });
      return of(undefined);
    });
    botaoTentarNovamente(harness.routeNativeElement as HTMLElement | undefined)?.click();
    harness.detectChanges();
    await harness.fixture.whenStable();

    expect(confirmarAcesso).toHaveBeenCalledTimes(2);
    expect(TestBed.inject(Router).url).toBe('/inicio');
  });

  it('CA9: link inválido ou expirado mostra o bloqueio e oferece "Solicitar novo link" para /entrar', async () => {
    confirmarAcesso.mockReturnValueOnce(throwError(() => new LinkInvalidoError()));
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/auth/callback');
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(TestBed.inject(Router).url).toBe('/auth/callback');
    const raiz = harness.routeNativeElement as HTMLElement | undefined;
    expect(raiz?.querySelector('[role="alert"]')?.textContent?.trim()).toBe(MENSAGEM_DE_BLOQUEIO);
    expect(botaoTentarNovamente(raiz)).toBeUndefined();

    const novoLink = linkSolicitarNovoLink(raiz);
    expect(novoLink?.getAttribute('href')).toBe('/entrar');

    novoLink?.click();
    await harness.fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/entrar');
  });
});
