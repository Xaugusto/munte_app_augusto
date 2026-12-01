import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  AuthApiError,
  AuthRetryableFetchError,
  type Session,
  type SupabaseClient,
} from '@supabase/supabase-js';
import { firstValueFrom } from 'rxjs';
import {
  AuthService,
  EmailNaoPermitidoError,
  FalhaAoConcluirAcessoError,
  FalhaAoSairError,
  FalhaDeRedeError,
  LinkInvalidoError,
} from './auth.service';
import { SUPABASE_CLIENT } from './supabase-client';

const EMAIL = 'fulano@alunos.utfpr.edu.br';
const REDIRECT = `${window.location.origin}/auth/callback`;
const TOKEN_DA_SESSAO = 'token-da-sessao';

type CallbackDeAuth = (evento: string, sessao: Session | null) => void;

interface ClienteFalso {
  signInWithOtp: ReturnType<typeof vi.fn>;
  getSession: ReturnType<typeof vi.fn>;
  onAuthStateChange: ReturnType<typeof vi.fn>;
  setSession: ReturnType<typeof vi.fn>;
  signOut: ReturnType<typeof vi.fn>;
}

const PARAMETROS_DO_LINK = {
  access_token: 'access-token-do-link',
  refresh_token: 'refresh-token-do-link',
};

interface Contexto {
  service: AuthService;
  cliente: ClienteFalso;
}

function sessaoDoSupabase(email = EMAIL): Session {
  return {
    access_token: TOKEN_DA_SESSAO,
    user: { email },
  } as unknown as Session;
}

// Configura o TestBed com o client falso (e o HttpClient simulado), sem instanciar o
// AuthService: quem precisa espiar o localStorage antes da construção injeta o service depois.
function configurarCliente(): ClienteFalso {
  const cliente: ClienteFalso = {
    signInWithOtp: vi.fn(),
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
    setSession: vi.fn(),
    signOut: vi.fn(),
  };
  cliente.signInWithOtp.mockResolvedValue({ data: { user: null }, error: null });
  cliente.getSession.mockResolvedValue({ data: { session: null }, error: null });
  cliente.onAuthStateChange.mockReturnValue({
    data: { subscription: { unsubscribe: vi.fn() } },
  });
  cliente.setSession.mockResolvedValue({ data: { user: null, session: null }, error: null });
  cliente.signOut.mockResolvedValue({ data: null, error: null });

  TestBed.configureTestingModule({
    providers: [
      { provide: SUPABASE_CLIENT, useValue: { auth: cliente } as unknown as SupabaseClient },
      provideHttpClient(),
      provideHttpClientTesting(),
    ],
  });

  return cliente;
}

function configurar(): Contexto {
  const cliente = configurarCliente();

  return {
    service: TestBed.inject(AuthService),
    cliente,
  };
}

async function solicitar(service: AuthService, email: string): Promise<void> {
  await firstValueFrom(service.solicitarLink(email));
}

async function mensagemDoErro(promise: Promise<unknown>): Promise<string> {
  const erro = await promise.catch((valor: unknown) => valor);
  expect(erro).toBeInstanceOf(Error);
  return (erro as Error).message;
}

function apresentarLinkNaUrl(): void {
  const hash = new URLSearchParams({
    ...PARAMETROS_DO_LINK,
    token_type: 'bearer',
    type: 'magiclink',
  }).toString();
  window.history.replaceState(null, '', `/auth/callback#${hash}`);
}

function limparUrl(): void {
  window.history.replaceState(null, '', '/');
}

describe('AuthService.solicitarLink com o client do Supabase', () => {
  let contexto: Contexto;

  beforeEach(() => {
    localStorage.clear();
    contexto = configurar();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('CA10: chama signInWithOtp com e-mail normalizado e emailRedirectTo sem devolver token', async () => {
    const resultado: unknown = await firstValueFrom(
      contexto.service.solicitarLink('  Fulano@Alunos.UTFPR.edu.br '),
    );

    expect(contexto.cliente.signInWithOtp).toHaveBeenCalledExactlyOnceWith({
      email: EMAIL,
      options: { emailRedirectTo: REDIRECT },
    });
    expect(resultado).toBeUndefined();
  });

  it('CA2: repetir o mesmo e-mail chama signInWithOtp com o mesmo e-mail normalizado nas duas vezes', async () => {
    await solicitar(contexto.service, 'FULANO@alunos.utfpr.edu.br');
    await solicitar(contexto.service, 'fulano@alunos.utfpr.edu.br');

    expect(contexto.cliente.signInWithOtp).toHaveBeenCalledTimes(2);
    expect(contexto.cliente.signInWithOtp).toHaveBeenNthCalledWith(1, {
      email: EMAIL,
      options: { emailRedirectTo: REDIRECT },
    });
    expect(contexto.cliente.signInWithOtp).toHaveBeenNthCalledWith(2, {
      email: EMAIL,
      options: { emailRedirectTo: REDIRECT },
    });
  });

  it.each(['fulano@gmail.com', 'fulano@utfpr.edu.br', 'fulano@alunos.utfpr.edu.br.x.com'])(
    'CA9: rejeita %s sem chamar o client',
    async (email) => {
      const erro = await firstValueFrom(contexto.service.solicitarLink(email)).catch(
        (valor: unknown) => valor,
      );

      expect(erro).toBeInstanceOf(EmailNaoPermitidoError);
      expect(contexto.cliente.signInWithOtp).not.toHaveBeenCalled();
    },
  );

  it('CA10: erro 429 retornado em { error } vira a mensagem de excesso de envios', async () => {
    contexto.cliente.signInWithOtp.mockResolvedValueOnce({
      data: { user: null },
      error: { status: 429, message: 'rate limit' },
    });

    const mensagem = await mensagemDoErro(solicitar(contexto.service, EMAIL));

    expect(mensagem).toBe('Muitos pedidos de link. Aguarde alguns minutos e tente novamente.');
    expect(contexto.cliente.signInWithOtp).toHaveBeenCalledOnce();
  });

  it('CA10: erro 429 rejeitado pela Promise vira a mensagem de excesso de envios', async () => {
    contexto.cliente.signInWithOtp.mockRejectedValueOnce({ status: 429, message: 'rate limit' });

    const mensagem = await mensagemDoErro(solicitar(contexto.service, EMAIL));

    expect(mensagem).toBe('Muitos pedidos de link. Aguarde alguns minutos e tente novamente.');
  });

  it('CA10: falha de rede retornada em { error } vira a mensagem de envio', async () => {
    contexto.cliente.signInWithOtp.mockResolvedValueOnce({
      data: { user: null },
      error: new Error('Failed to fetch'),
    });

    const erro = await solicitar(contexto.service, EMAIL).catch((valor: unknown) => valor);

    expect(erro).toBeInstanceOf(FalhaDeRedeError);
    expect((erro as Error).message).toBe(
      'Não foi possível enviar o link. Verifique sua conexão e tente novamente.',
    );
  });

  it('CA10: falha de rede rejeitada pela Promise vira a mensagem de envio', async () => {
    contexto.cliente.signInWithOtp.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const mensagem = await mensagemDoErro(solicitar(contexto.service, EMAIL));

    expect(mensagem).toBe(
      'Não foi possível enviar o link. Verifique sua conexão e tente novamente.',
    );
  });
});

describe('AuthService.restaurarSessao com o client do Supabase', () => {
  let contexto: Contexto;

  beforeEach(() => {
    localStorage.clear();
    contexto = configurar();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('CA3: usa getSession e onAuthStateChange e publica sessao, autenticado e accessToken', async () => {
    contexto.cliente.getSession.mockResolvedValue({
      data: { session: sessaoDoSupabase() },
      error: null,
    });

    await contexto.service.restaurarSessao();

    expect(contexto.cliente.getSession).toHaveBeenCalledOnce();
    expect(contexto.cliente.onAuthStateChange).toHaveBeenCalledOnce();
    expect(contexto.service.sessao()).toEqual({ email: EMAIL });
    expect(contexto.service.autenticado()).toBe(true);
    expect(contexto.service.accessToken()).toBe(TOKEN_DA_SESSAO);
  });

  it('CA3: onAuthStateChange atualiza sessao, autenticado e accessToken', async () => {
    let aoMudarSessao: CallbackDeAuth | undefined;
    contexto.cliente.onAuthStateChange.mockImplementation((callback: CallbackDeAuth) => {
      aoMudarSessao = callback;
      return { data: { subscription: { unsubscribe: vi.fn() } } };
    });
    contexto.cliente.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });

    await contexto.service.restaurarSessao();
    expect(contexto.service.autenticado()).toBe(false);

    aoMudarSessao?.('SIGNED_IN', sessaoDoSupabase());
    expect(contexto.service.sessao()).toEqual({ email: EMAIL });
    expect(contexto.service.autenticado()).toBe(true);
    expect(contexto.service.accessToken()).toBe(TOKEN_DA_SESSAO);

    aoMudarSessao?.('SIGNED_OUT', null);
    expect(contexto.service.sessao()).toBeNull();
    expect(contexto.service.autenticado()).toBe(false);
    expect(contexto.service.accessToken()).toBeNull();
  });

  it('CA3: sem sessão no getSession mantém os signals vazios', async () => {
    await contexto.service.restaurarSessao();

    expect(contexto.service.sessao()).toBeNull();
    expect(contexto.service.autenticado()).toBe(false);
    expect(contexto.service.accessToken()).toBeNull();
  });
});

describe('AuthService.confirmarAcesso com o client do Supabase', () => {
  let contexto: Contexto;

  beforeEach(() => {
    localStorage.clear();
    contexto = configurar();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('CA1/CA2: com sessão estabelecida no retorno do link, publica a conta e conclui', async () => {
    contexto.cliente.getSession.mockResolvedValue({
      data: { session: sessaoDoSupabase() },
      error: null,
    });

    await firstValueFrom(contexto.service.confirmarAcesso());

    expect(contexto.service.sessao()).toEqual({ email: EMAIL });
    expect(contexto.service.autenticado()).toBe(true);
    expect(contexto.service.accessToken()).toBe(TOKEN_DA_SESSAO);
  });

  it('CA6: falha de comunicação ao restaurar vira a mensagem de conclusão', async () => {
    contexto.cliente.getSession.mockResolvedValue({
      data: { session: null },
      error: { message: 'Failed to fetch' },
    });

    const erro = await firstValueFrom(contexto.service.confirmarAcesso()).catch(
      (valor: unknown) => valor,
    );

    expect(erro).toBeInstanceOf(FalhaAoConcluirAcessoError);
    expect((erro as Error).message).toBe(
      'Não foi possível concluir seu acesso. Verifique sua conexão e tente novamente.',
    );
    expect(contexto.service.autenticado()).toBe(false);
  });

  it('CA9: sem sessão e sem erro, o link é inválido e o acesso fica bloqueado', async () => {
    const erro = await firstValueFrom(contexto.service.confirmarAcesso()).catch(
      (valor: unknown) => valor,
    );

    expect(erro).toBeInstanceOf(LinkInvalidoError);
    expect((erro as Error).message).toBe('e-mail não permitido ou link inválido');
    expect(contexto.service.autenticado()).toBe(false);
  });

  it('CA9: sessão de e-mail fora do domínio permitido também é bloqueada', async () => {
    contexto.cliente.getSession.mockResolvedValue({
      data: { session: sessaoDoSupabase('fulano@gmail.com') },
      error: null,
    });

    const erro = await firstValueFrom(contexto.service.confirmarAcesso()).catch(
      (valor: unknown) => valor,
    );

    expect(erro).toBeInstanceOf(LinkInvalidoError);
    expect(contexto.service.autenticado()).toBe(false);
  });
});

describe('AuthService.confirmarAcesso distinguindo rede de link inválido', () => {
  let contexto: Contexto;

  beforeEach(() => {
    localStorage.clear();
    limparUrl();
    contexto = configurar();
  });

  afterEach(() => {
    localStorage.clear();
    limparUrl();
  });

  it('CA6: erro retentável em setSession durante reprocessamento do link vira FalhaAoConcluirAcessoError', async () => {
    apresentarLinkNaUrl();
    contexto.cliente.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    contexto.cliente.setSession.mockResolvedValue({
      data: { user: null, session: null },
      error: new AuthRetryableFetchError('Failed to fetch', 0),
    });

    const erro = await firstValueFrom(contexto.service.confirmarAcesso()).catch(
      (valor: unknown) => valor,
    );

    expect(erro).toBeInstanceOf(FalhaAoConcluirAcessoError);
    expect(erro).not.toBeInstanceOf(LinkInvalidoError);
    expect((erro as Error).message).toBe(
      'Não foi possível concluir seu acesso. Verifique sua conexão e tente novamente.',
    );
    expect(contexto.cliente.setSession).toHaveBeenCalledExactlyOnceWith(PARAMETROS_DO_LINK);
    expect(contexto.service.autenticado()).toBe(false);
  });

  it('CA6: a segunda tentativa reapresenta o link retido e conclui quando a rede volta', async () => {
    apresentarLinkNaUrl();
    contexto.cliente.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    contexto.cliente.setSession
      .mockResolvedValueOnce({
        data: { user: null, session: null },
        error: new AuthRetryableFetchError('Failed to fetch', 0),
      })
      .mockResolvedValueOnce({
        data: { user: sessaoDoSupabase().user, session: sessaoDoSupabase() },
        error: null,
      });

    await firstValueFrom(contexto.service.confirmarAcesso()).catch(() => undefined);
    limparUrl();
    await firstValueFrom(contexto.service.confirmarAcesso());

    expect(contexto.cliente.setSession).toHaveBeenCalledTimes(2);
    expect(contexto.cliente.setSession).toHaveBeenNthCalledWith(1, PARAMETROS_DO_LINK);
    expect(contexto.cliente.setSession).toHaveBeenNthCalledWith(2, PARAMETROS_DO_LINK);
    expect(contexto.service.sessao()).toEqual({ email: EMAIL });
    expect(contexto.service.autenticado()).toBe(true);
  });

  it('CA1/CA9: novos tokens na URL do callback têm precedência sobre parâmetros retidos de tentativa anterior', async () => {
    apresentarLinkNaUrl();
    contexto.cliente.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    const parametrosNovos = {
      access_token: 'access-token-novo',
      refresh_token: 'refresh-token-novo',
    };
    const hashNovo = new URLSearchParams({
      ...parametrosNovos,
      token_type: 'bearer',
      type: 'magiclink',
    }).toString();
    contexto.cliente.setSession
      .mockResolvedValueOnce({
        data: { user: null, session: null },
        error: new AuthRetryableFetchError('Failed to fetch', 0),
      })
      .mockResolvedValueOnce({
        data: { user: sessaoDoSupabase().user, session: sessaoDoSupabase() },
        error: null,
      });

    await firstValueFrom(contexto.service.confirmarAcesso()).catch(() => undefined);
    window.history.replaceState(null, '', `/auth/callback#${hashNovo}`);
    await firstValueFrom(contexto.service.confirmarAcesso());

    expect(contexto.cliente.setSession).toHaveBeenCalledTimes(2);
    expect(contexto.cliente.setSession).toHaveBeenNthCalledWith(1, PARAMETROS_DO_LINK);
    expect(contexto.cliente.setSession).toHaveBeenNthCalledWith(2, parametrosNovos);
    expect(contexto.service.sessao()).toEqual({ email: EMAIL });
    expect(contexto.service.autenticado()).toBe(true);
  });

  it('CA6: rejeição da Promise em setSession durante reprocessamento vira FalhaAoConcluirAcessoError e permite retry', async () => {
    apresentarLinkNaUrl();
    contexto.cliente.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    contexto.cliente.setSession
      .mockRejectedValueOnce(new AuthRetryableFetchError('Failed to fetch', 0))
      .mockResolvedValueOnce({
        data: { user: sessaoDoSupabase().user, session: sessaoDoSupabase() },
        error: null,
      });

    const erro = await firstValueFrom(contexto.service.confirmarAcesso()).catch(
      (valor: unknown) => valor,
    );
    expect(erro).toBeInstanceOf(FalhaAoConcluirAcessoError);
    expect(erro).not.toBeInstanceOf(LinkInvalidoError);

    limparUrl();
    await firstValueFrom(contexto.service.confirmarAcesso());

    expect(contexto.cliente.setSession).toHaveBeenCalledTimes(2);
    expect(contexto.cliente.setSession).toHaveBeenNthCalledWith(1, PARAMETROS_DO_LINK);
    expect(contexto.cliente.setSession).toHaveBeenNthCalledWith(2, PARAMETROS_DO_LINK);
    expect(contexto.service.sessao()).toEqual({ email: EMAIL });
  });

  it('CA9: link inválido ou expirado com parâmetros na URL continua LinkInvalidoError', async () => {
    apresentarLinkNaUrl();
    contexto.cliente.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    contexto.cliente.setSession.mockResolvedValue({
      data: { user: null, session: null },
      error: new AuthApiError('Invalid token', 403, 'invalid_jwt'),
    });

    const erro = await firstValueFrom(contexto.service.confirmarAcesso()).catch(
      (valor: unknown) => valor,
    );

    expect(erro).toBeInstanceOf(LinkInvalidoError);
    expect(erro).not.toBeInstanceOf(FalhaAoConcluirAcessoError);
    expect((erro as Error).message).toBe('e-mail não permitido ou link inválido');
  });

  it('S1: rejeição definitiva de link inválido limpa parâmetros retidos e não reprocessa no próximo callback', async () => {
    apresentarLinkNaUrl();
    contexto.cliente.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    contexto.cliente.setSession.mockResolvedValue({
      data: { user: null, session: null },
      error: new AuthApiError('Invalid token', 403, 'invalid_jwt'),
    });

    await firstValueFrom(contexto.service.confirmarAcesso()).catch(() => undefined);
    limparUrl();
    contexto.cliente.setSession.mockClear();

    const erro = await firstValueFrom(contexto.service.confirmarAcesso()).catch(
      (valor: unknown) => valor,
    );

    expect(erro).toBeInstanceOf(LinkInvalidoError);
    expect(contexto.cliente.setSession).not.toHaveBeenCalled();
  });

  it('S1: conclusão bem-sucedida limpa parâmetros retidos e não reprocessa no próximo callback', async () => {
    apresentarLinkNaUrl();
    contexto.cliente.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    contexto.cliente.setSession.mockResolvedValue({
      data: { user: sessaoDoSupabase().user, session: sessaoDoSupabase() },
      error: null,
    });

    await firstValueFrom(contexto.service.confirmarAcesso());
    limparUrl();
    contexto.cliente.getSession.mockResolvedValue({ data: { session: null }, error: null });
    contexto.cliente.setSession.mockClear();

    const erro = await firstValueFrom(contexto.service.confirmarAcesso()).catch(
      (valor: unknown) => valor,
    );

    expect(erro).toBeInstanceOf(LinkInvalidoError);
    expect(contexto.cliente.setSession).not.toHaveBeenCalled();
  });
});

describe('AuthService.sair com o client do Supabase', () => {
  let contexto: Contexto;

  beforeEach(() => {
    localStorage.clear();
    contexto = configurar();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('CA4: chama signOut() sem argumentos e conclui quando não há erro', async () => {
    const resultado: unknown = await firstValueFrom(contexto.service.sair());

    expect(resultado).toBeUndefined();
    expect(contexto.cliente.signOut).toHaveBeenCalledOnce();
    expect(contexto.cliente.signOut.mock.calls[0]).toEqual([]);
  });

  it('CA4: sucesso encerra a sessão local', async () => {
    contexto.cliente.getSession.mockResolvedValue({
      data: { session: sessaoDoSupabase() },
      error: null,
    });
    await contexto.service.restaurarSessao();
    expect(contexto.service.autenticado()).toBe(true);

    await firstValueFrom(contexto.service.sair());

    expect(contexto.service.sessao()).toBeNull();
    expect(contexto.service.autenticado()).toBe(false);
    expect(contexto.service.accessToken()).toBeNull();
  });

  it('CA7: erro sem rede em { error } vira FalhaAoSairError e mantém a sessão', async () => {
    contexto.cliente.getSession.mockResolvedValue({
      data: { session: sessaoDoSupabase() },
      error: null,
    });
    await contexto.service.restaurarSessao();
    contexto.cliente.signOut.mockResolvedValueOnce({
      data: null,
      error: new Error('sem rede'),
    });

    const erro = await firstValueFrom(contexto.service.sair()).catch((valor: unknown) => valor);

    expect(erro).toBeInstanceOf(FalhaAoSairError);
    expect((erro as Error).message).toBe(
      'Não foi possível sair. Verifique sua conexão e tente novamente.',
    );
    expect(contexto.service.sessao()).toEqual({ email: EMAIL });
    expect(contexto.service.autenticado()).toBe(true);
    expect(contexto.service.accessToken()).toBe(TOKEN_DA_SESSAO);
  });
});

describe('AuthService.sair sem o client do Supabase', () => {
  it('CA7: sem client é falha de comunicação, nunca um sair bem-sucedido', async () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(AuthService);

    const erro = await firstValueFrom(service.sair()).catch((valor: unknown) => valor);

    expect(erro).toBeInstanceOf(FalhaAoSairError);
    expect((erro as Error).message).toBe(
      'Não foi possível sair. Verifique sua conexão e tente novamente.',
    );
  });
});

describe('AuthService sem o login simulado e o legado', () => {
  let cliente: ClienteFalso;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.removeItem('munte.sessao');
    cliente = configurarCliente();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.removeItem('munte.sessao');
    vi.restoreAllMocks();
  });

  it('não lê nem grava munte.sessao no localStorage; a fonte da sessão é o Supabase', async () => {
    localStorage.setItem('munte.sessao', JSON.stringify({ email: EMAIL }));
    const lerItem = vi.spyOn(Storage.prototype, 'getItem');
    const gravarItem = vi.spyOn(Storage.prototype, 'setItem');
    cliente.getSession.mockResolvedValue({ data: { session: null }, error: null });

    // Injeta depois dos spies: uma releitura no construtor também seria pega.
    const service = TestBed.inject(AuthService);

    await service.restaurarSessao();
    await firstValueFrom(service.solicitarLink(EMAIL));
    await firstValueFrom(service.confirmarAcesso()).catch(() => undefined);
    await firstValueFrom(service.sair());

    expect(lerItem.mock.calls.map(([chave]) => chave)).not.toContain('munte.sessao');
    expect(gravarItem.mock.calls.map(([chave]) => chave)).not.toContain('munte.sessao');
    expect(service.sessao()).toBeNull();
    expect(service.autenticado()).toBe(false);
    expect(service.accessToken()).toBeNull();
  });

  it('não faz POST nem PATCH em /magicLinks; o link é pedido e confirmado no Supabase', async () => {
    const service = TestBed.inject(AuthService);

    await firstValueFrom(service.solicitarLink(EMAIL));
    await service.restaurarSessao();
    await firstValueFrom(service.confirmarAcesso()).catch(() => undefined);
    await firstValueFrom(service.sair());

    const escritasNoLegado = http.match(
      (req) => req.url.includes('/magicLinks') && (req.method === 'POST' || req.method === 'PATCH'),
    );
    expect(escritasNoLegado).toEqual([]);
    expect(cliente.signInWithOtp).toHaveBeenCalledOnce();
    http.verify();
  });

  it('não mantém o helper legado de leitura de sessão (munte.sessao)', () => {
    const service = TestBed.inject(AuthService);
    expect((service as unknown as { lerSessao?: unknown }).lerSessao).toBeUndefined();
  });
});

describe('SUPABASE_CLIENT', () => {
  it('não é providedIn: root: sem provider o token não pode ser injetado', () => {
    TestBed.configureTestingModule({});

    expect(() => TestBed.inject(SUPABASE_CLIENT)).toThrow(/No provider.*SUPABASE_CLIENT/);
  });
});
