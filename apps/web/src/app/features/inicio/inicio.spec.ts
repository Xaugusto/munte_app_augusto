import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { routes } from '../../app.routes';
import { AuthService } from '../../core/services/auth.service';
import { SUPABASE_CLIENT } from '../../core/services/supabase-client';
import { Inicio } from './inicio';

const EMAIL = 'fulano@alunos.utfpr.edu.br';
const TOKEN_DA_SESSAO = 'token-da-sessao';
const MENSAGEM_DE_FALHA =
  'Não foi possível sair. Verifique sua conexão e tente novamente.';

interface ClienteFalso {
  signInWithOtp: ReturnType<typeof vi.fn>;
  getSession: ReturnType<typeof vi.fn>;
  onAuthStateChange: ReturnType<typeof vi.fn>;
  signOut: ReturnType<typeof vi.fn>;
}

interface Contexto {
  harness: RouterTestingHarness;
  raiz: HTMLElement;
}

function sessaoDoSupabase(): Session {
  return {
    access_token: TOKEN_DA_SESSAO,
    user: { email: EMAIL },
  } as unknown as Session;
}

function botaoComTexto(raiz: HTMLElement, texto: string): HTMLButtonElement | undefined {
  return Array.from(raiz.querySelectorAll<HTMLButtonElement>('button')).find(
    (botao) => botao.textContent?.trim() === texto,
  );
}

describe('Inicio (tela Início)', () => {
  let cliente: ClienteFalso;
  let handleError: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    cliente = {
      signInWithOtp: vi.fn(),
      getSession: vi.fn().mockResolvedValue({
        data: { session: sessaoDoSupabase() },
        error: null,
      }),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
      signOut: vi.fn().mockResolvedValue({ data: null, error: null }),
    };
    handleError = vi.fn();

    localStorage.clear();
    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        {
          provide: SUPABASE_CLIENT,
          useValue: { auth: cliente } as unknown as SupabaseClient,
        },
        { provide: ErrorHandler, useValue: { handleError } },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
  });

  async function abrirInicio(url = '/inicio'): Promise<Contexto> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    await harness.fixture.whenStable();
    harness.detectChanges();

    const tela = harness.fixture.debugElement.query(By.directive(Inicio));
    expect(tela, 'tela Início').toBeTruthy();
    return { harness, raiz: tela.nativeElement as HTMLElement };
  }

  async function acionar(
    harness: RouterTestingHarness,
    botao: HTMLButtonElement | undefined,
  ): Promise<void> {
    expect(botao, 'botão').toBeTruthy();
    botao!.click();
    harness.detectChanges();
    await new Promise<void>((resolve) => setTimeout(resolve));
    await harness.fixture.whenStable();
    harness.detectChanges();
    await harness.fixture.whenStable();
  }

  it('CA2: mostra o e-mail com que o aluno entrou', async () => {
    const { raiz } = await abrirInicio();

    expect(raiz.textContent).toContain(`Você entrou como ${EMAIL}`);
  });

  it('CA4: "Sair" chama signOut() sem argumentos, encerra a sessão e navega para /entrar', async () => {
    const { harness, raiz } = await abrirInicio();
    const authService = TestBed.inject(AuthService);
    expect(authService.autenticado()).toBe(true);

    await acionar(harness, botaoComTexto(raiz, 'Sair'));

    expect(cliente.signOut).toHaveBeenCalledOnce();
    expect(cliente.signOut.mock.calls[0]).toEqual([]);
    expect(authService.autenticado()).toBe(false);
    expect(TestBed.inject(Router).url).toBe('/entrar');
    expect(handleError).not.toHaveBeenCalled();
  });

  it('CA7: erro sem rede mantém a sessão, não navega e mostra a mensagem com "Tentar novamente"', async () => {
    cliente.signOut.mockResolvedValueOnce({ data: null, error: new Error('sem rede') });
    const { harness, raiz } = await abrirInicio();
    const authService = TestBed.inject(AuthService);

    await acionar(harness, botaoComTexto(raiz, 'Sair'));

    expect(TestBed.inject(Router).url).toBe('/inicio');
    expect(authService.autenticado()).toBe(true);
    expect(authService.sessao()).toEqual({ email: EMAIL });
    expect(raiz.querySelector('[role="alert"]')?.textContent?.trim()).toBe(MENSAGEM_DE_FALHA);
    expect(botaoComTexto(raiz, 'Tentar novamente')).toBeTruthy();
    expect(handleError).not.toHaveBeenCalled();
  });

  it('CA7: "Tentar novamente" reexecuta o sair e, com sucesso, encerra a sessão e navega para /entrar', async () => {
    cliente.signOut.mockResolvedValueOnce({ data: null, error: new Error('sem rede') });
    const { harness, raiz } = await abrirInicio();

    await acionar(harness, botaoComTexto(raiz, 'Sair'));
    await acionar(harness, botaoComTexto(raiz, 'Tentar novamente'));

    expect(cliente.signOut).toHaveBeenCalledTimes(2);
    expect(TestBed.inject(AuthService).autenticado()).toBe(false);
    expect(TestBed.inject(Router).url).toBe('/entrar');
    expect(handleError).not.toHaveBeenCalled();
  });

  it('US17 CA5: com ?excluida=1, mostra o aviso "Oferta excluída."', async () => {
    const { raiz } = await abrirInicio('/inicio?excluida=1');

    expect(raiz.querySelector('[role="status"]')?.textContent?.trim()).toBe('Oferta excluída.');
  });

  it('US17 CA5: sem ?excluida, o aviso "Oferta excluída." não aparece', async () => {
    const { raiz } = await abrirInicio();

    expect(raiz.textContent).toContain(`Você entrou como ${EMAIL}`);
    expect(raiz.textContent).not.toContain('Oferta excluída.');
  });
});
