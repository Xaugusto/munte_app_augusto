import { HttpErrorResponse } from '@angular/common/http';
import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { routes } from '../../../app.routes';
import {
  AuthService,
  EmailNaoPermitidoError,
  FalhaDeRedeError,
  MuitosPedidosError,
} from '../../../core/services/auth.service';
import { Login } from './login';

describe('Login (tela Entrar)', () => {
  const mensagemDeBloqueio = 'e-mail não permitido ou link inválido';
  const mensagemDeFalhaDeRede =
    'Não foi possível enviar o link. Verifique sua conexão e tente novamente.';
  const mensagemDeMuitosPedidos =
    'Muitos pedidos de link. Aguarde alguns minutos e tente novamente.';
  let solicitarLink: ReturnType<typeof vi.fn>;
  let handleError: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    solicitarLink = vi.fn(() => of(undefined));
    handleError = vi.fn();
    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: AuthService, useValue: { solicitarLink } },
        { provide: ErrorHandler, useValue: { handleError } },
      ],
    }).compileComponents();
  });

  async function abrirTelaEntrar(): Promise<{ harness: RouterTestingHarness; raiz: HTMLElement }> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/entrar');
    // A rota ativa é a casca (Shell); a tela Entrar fica no <main> dela.
    const tela = harness.fixture.debugElement.query(By.directive(Login));
    expect(tela, 'tela Entrar').toBeTruthy();
    return { harness, raiz: tela.nativeElement as HTMLElement };
  }

  function digitarEmail(harness: RouterTestingHarness, raiz: HTMLElement, email: string): void {
    const campo = raiz.querySelector<HTMLInputElement>('input[type="email"]');
    expect(campo).toBeTruthy();
    campo!.value = email;
    campo!.dispatchEvent(new Event('input'));
    harness.detectChanges();
  }

  function botaoSolicitar(raiz: HTMLElement): HTMLButtonElement {
    const botao = raiz.querySelector<HTMLButtonElement>('button[type="submit"]');
    expect(botao).toBeTruthy();
    return botao!;
  }

  function quadroEmailSimulado(raiz: HTMLElement): HTMLElement | undefined {
    return Array.from(raiz.querySelectorAll<HTMLElement>('section')).find(
      (secao) => secao.querySelector('h2')?.textContent?.trim() === 'E-mail simulado',
    );
  }

  function linkComToken(raiz: HTMLElement): HTMLAnchorElement | null {
    return raiz.querySelector<HTMLAnchorElement>('a[href*="?token="]');
  }

  function confirmacaoPorEmail(raiz: HTMLElement): HTMLElement | null {
    return raiz.querySelector<HTMLElement>('[role="status"]');
  }

  async function submeter(
    harness: RouterTestingHarness,
    raiz: HTMLElement,
    email: string,
  ): Promise<void> {
    digitarEmail(harness, raiz, email);
    botaoSolicitar(raiz).click();
    harness.detectChanges();
    await harness.fixture.whenStable();
  }

  function mensagemDeErro(raiz: HTMLElement): HTMLElement | null {
    return raiz.querySelector<HTMLElement>('[role="alert"]');
  }

  function alertaComTexto(raiz: HTMLElement, texto: string): HTMLElement | undefined {
    return Array.from(raiz.querySelectorAll<HTMLElement>('[role="alert"]')).find(
      (alerta) => alerta.textContent?.trim() === texto,
    );
  }

  function campoEmail(raiz: HTMLElement): HTMLInputElement {
    const campo = raiz.querySelector<HTMLInputElement>('input[type="email"]');
    expect(campo).toBeTruthy();
    return campo!;
  }

  function rejeitarComFalhaDeRede(): void {
    solicitarLink.mockReturnValueOnce(throwError(() => new FalhaDeRedeError()));
  }

  function rejeitarComEmailNaoPermitido(): void {
    solicitarLink.mockReturnValueOnce(throwError(() => new EmailNaoPermitidoError()));
  }

  function rejeitarComMuitosPedidos(): void {
    solicitarLink.mockReturnValueOnce(throwError(() => new MuitosPedidosError()));
  }

  it('CA1: a rota /entrar apresenta a tela Entrar', async () => {
    const { raiz } = await abrirTelaEntrar();

    expect(raiz.querySelector('input[type="email"]')).toBeTruthy();
    expect(quadroEmailSimulado(raiz)).toBeUndefined();
    expect(confirmacaoPorEmail(raiz)).toBeNull();
  });

  it('CA10: ao solicitar acesso com e-mail @alunos.utfpr.edu.br, confirma o envio por e-mail sem mostrar link local', async () => {
    const { harness, raiz } = await abrirTelaEntrar();

    await submeter(harness, raiz, 'fulano@alunos.utfpr.edu.br');

    expect(solicitarLink).toHaveBeenCalledOnce();
    expect(solicitarLink).toHaveBeenCalledWith('fulano@alunos.utfpr.edu.br');
    expect(confirmacaoPorEmail(raiz)?.textContent?.trim()).toBe(
      'Enviamos um link de confirmação para fulano@alunos.utfpr.edu.br. Abra o e-mail para entrar.',
    );
    expect(quadroEmailSimulado(raiz)).toBeUndefined();
    expect(linkComToken(raiz)).toBeNull();
    expect(mensagemDeErro(raiz)).toBeNull();
    expect(botaoSolicitar(raiz).textContent?.trim()).toBe('Solicitar acesso');
  });

  it.each(['', 'fulano', 'fulano@'])(
    'CA1: o botão fica desabilitado com o campo "%s" (vazio ou fora do formato de e-mail)',
    async (email) => {
      const { harness, raiz } = await abrirTelaEntrar();

      digitarEmail(harness, raiz, email);

      const botao = botaoSolicitar(raiz);
      expect(botao.disabled).toBe(true);
      botao.click();
      harness.detectChanges();
      expect(solicitarLink).not.toHaveBeenCalled();
    },
  );

  it.each(['fulano@gmail.com', 'fulano@utfpr.edu.br'])(
    'CA9: ao solicitar acesso com "%s", exibe "e-mail não permitido ou link inválido" sem confirmar nem mostrar link',
    async (email) => {
      rejeitarComEmailNaoPermitido();
      const { harness, raiz } = await abrirTelaEntrar();

      await submeter(harness, raiz, email);

      expect(solicitarLink).toHaveBeenCalledWith(email);
      expect(mensagemDeErro(raiz)?.textContent?.trim()).toBe(mensagemDeBloqueio);
      expect(quadroEmailSimulado(raiz)).toBeUndefined();
      expect(linkComToken(raiz)).toBeNull();
      expect(confirmacaoPorEmail(raiz)).toBeNull();
      expect(handleError).not.toHaveBeenCalled();

      const campo = campoEmail(raiz);
      expect(mensagemDeErro(raiz)?.id).toBeTruthy();
      expect(campo.getAttribute('aria-describedby')).toBe(mensagemDeErro(raiz)?.id);
      expect(campo.getAttribute('aria-invalid')).toBe('true');
    },
  );

  it('CA10: excesso de pedidos mostra a mensagem específica e mantém o e-mail digitado', async () => {
    rejeitarComMuitosPedidos();
    const { harness, raiz } = await abrirTelaEntrar();

    await submeter(harness, raiz, 'fulano@alunos.utfpr.edu.br');

    expect(solicitarLink).toHaveBeenCalledWith('fulano@alunos.utfpr.edu.br');
    expect(alertaComTexto(raiz, mensagemDeMuitosPedidos)).toBeTruthy();
    expect(alertaComTexto(raiz, mensagemDeFalhaDeRede)).toBeUndefined();
    expect(confirmacaoPorEmail(raiz)).toBeNull();
    expect(linkComToken(raiz)).toBeNull();
    expect(campoEmail(raiz).value).toBe('fulano@alunos.utfpr.edu.br');
    expect(botaoSolicitar(raiz).textContent?.trim()).toBe('Solicitar acesso');
    expect(handleError).not.toHaveBeenCalled();
  });

  it('CA9/CA10: sem erro, a tela não exibe a mensagem de bloqueio nem marca o campo como inválido', async () => {
    const { harness, raiz } = await abrirTelaEntrar();

    await submeter(harness, raiz, 'fulano@alunos.utfpr.edu.br');

    expect(mensagemDeErro(raiz)).toBeNull();
    expect(confirmacaoPorEmail(raiz)).toBeTruthy();
    expect(campoEmail(raiz).hasAttribute('aria-describedby')).toBe(false);
    expect(campoEmail(raiz).hasAttribute('aria-invalid')).toBe(false);
  });

  it('CA9/CA10: errar e depois acertar — o alerta some e a confirmação por e-mail aparece', async () => {
    rejeitarComEmailNaoPermitido();
    const { harness, raiz } = await abrirTelaEntrar();

    await submeter(harness, raiz, 'fulano@gmail.com');
    expect(mensagemDeErro(raiz)).toBeTruthy();

    await submeter(harness, raiz, 'fulano@alunos.utfpr.edu.br');

    expect(mensagemDeErro(raiz)).toBeNull();
    expect(confirmacaoPorEmail(raiz)?.textContent?.trim()).toBe(
      'Enviamos um link de confirmação para fulano@alunos.utfpr.edu.br. Abra o e-mail para entrar.',
    );
  });

  it('CA9/CA10: acertar e depois errar — a confirmação some e o alerta aparece', async () => {
    const { harness, raiz } = await abrirTelaEntrar();

    await submeter(harness, raiz, 'fulano@alunos.utfpr.edu.br');
    expect(confirmacaoPorEmail(raiz)).toBeTruthy();

    rejeitarComEmailNaoPermitido();
    await submeter(harness, raiz, 'fulano@gmail.com');

    expect(confirmacaoPorEmail(raiz)).toBeNull();
    expect(mensagemDeErro(raiz)?.textContent?.trim()).toBe(mensagemDeBloqueio);
    expect(linkComToken(raiz)).toBeNull();
  });

  it('CA10: falha de rede exibe a mensagem de falha e o botão "Tentar novamente", mantém o e-mail e não vai ao ErrorHandler', async () => {
    rejeitarComFalhaDeRede();
    const { harness, raiz } = await abrirTelaEntrar();

    await submeter(harness, raiz, 'fulano@alunos.utfpr.edu.br');

    expect(alertaComTexto(raiz, mensagemDeFalhaDeRede)).toBeTruthy();
    expect(alertaComTexto(raiz, mensagemDeBloqueio)).toBeUndefined();
    expect(confirmacaoPorEmail(raiz)).toBeNull();
    expect(handleError).not.toHaveBeenCalled();

    const botao = botaoSolicitar(raiz);
    expect(botao.textContent?.trim()).toBe('Tentar novamente');
    expect(botao.disabled).toBe(false);
    expect(raiz.querySelectorAll('button[type="submit"]')).toHaveLength(1);

    const campo = campoEmail(raiz);
    expect(campo.value).toBe('fulano@alunos.utfpr.edu.br');
    expect(campo.hasAttribute('aria-invalid')).toBe(false);
    expect(campo.hasAttribute('aria-describedby')).toBe(false);
  });

  it('CA10: "Tentar novamente" reenvia o e-mail mantido e, com sucesso, confirma o envio por e-mail', async () => {
    rejeitarComFalhaDeRede();
    const { harness, raiz } = await abrirTelaEntrar();
    await submeter(harness, raiz, 'fulano@alunos.utfpr.edu.br');

    const tentarNovamente = botaoSolicitar(raiz);
    expect(tentarNovamente.textContent?.trim()).toBe('Tentar novamente');
    tentarNovamente.click();
    harness.detectChanges();
    await harness.fixture.whenStable();

    expect(solicitarLink).toHaveBeenCalledTimes(2);
    expect(solicitarLink).toHaveBeenLastCalledWith('fulano@alunos.utfpr.edu.br');
    expect(confirmacaoPorEmail(raiz)?.textContent?.trim()).toBe(
      'Enviamos um link de confirmação para fulano@alunos.utfpr.edu.br. Abra o e-mail para entrar.',
    );
    expect(alertaComTexto(raiz, mensagemDeFalhaDeRede)).toBeUndefined();
    expect(botaoSolicitar(raiz).textContent?.trim()).toBe('Solicitar acesso');
  });

  it('erro que não é de e-mail não permitido nem de rede (ex.: 500) não exibe mensagem e é repassado ao ErrorHandler', async () => {
    const erroDoServidor = new HttpErrorResponse({
      status: 500,
      statusText: 'Internal Server Error',
    });
    solicitarLink.mockReturnValueOnce(throwError(() => erroDoServidor));
    const { harness, raiz } = await abrirTelaEntrar();

    await submeter(harness, raiz, 'fulano@alunos.utfpr.edu.br');

    expect(alertaComTexto(raiz, mensagemDeBloqueio)).toBeUndefined();
    expect(alertaComTexto(raiz, mensagemDeFalhaDeRede)).toBeUndefined();
    expect(alertaComTexto(raiz, mensagemDeMuitosPedidos)).toBeUndefined();
    expect(confirmacaoPorEmail(raiz)).toBeNull();
    expect(linkComToken(raiz)).toBeNull();
    expect(botaoSolicitar(raiz).textContent?.trim()).toBe('Solicitar acesso');
    expect(handleError).toHaveBeenCalledWith(erroDoServidor);
  });
});
