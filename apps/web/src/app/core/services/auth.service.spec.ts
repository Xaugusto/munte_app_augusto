import { TestBed } from '@angular/core/testing';
import type { SupabaseClient } from '@supabase/supabase-js';
import { firstValueFrom } from 'rxjs';
import {
  AuthService,
  EmailNaoPermitidoError,
  FalhaDeRedeError,
  ResultadoDaConfirmacao,
} from './auth.service';
import { SUPABASE_CLIENT } from './supabase-client';

const EMAIL = 'fulano@alunos.utfpr.edu.br';
const REDIRECT = `${window.location.origin}/auth/callback`;
const TOKEN = '11111111-2222-3333-4444-555555555555';

interface ClienteFalso {
  signInWithOtp: ReturnType<typeof vi.fn>;
  getSession: ReturnType<typeof vi.fn>;
  onAuthStateChange: ReturnType<typeof vi.fn>;
  signOut: ReturnType<typeof vi.fn>;
}

interface Contexto {
  service: AuthService;
  cliente: ClienteFalso;
}

function configurar(): Contexto {
  const cliente: ClienteFalso = {
    signInWithOtp: vi.fn(),
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
    signOut: vi.fn(),
  };
  cliente.signInWithOtp.mockResolvedValue({ data: { user: null }, error: null });

  TestBed.configureTestingModule({
    providers: [
      { provide: SUPABASE_CLIENT, useValue: { auth: cliente } as unknown as SupabaseClient },
    ],
  });

  return {
    service: TestBed.inject(AuthService),
    cliente,
  };
}

async function solicitar(service: AuthService, email: string): Promise<void> {
  await firstValueFrom(service.solicitarLink(email));
}

async function confirmar(service: AuthService, token: string): Promise<ResultadoDaConfirmacao> {
  return firstValueFrom(service.confirmarLink(token));
}

async function mensagemDoErro(promise: Promise<unknown>): Promise<string> {
  const erro = await promise.catch((valor: unknown) => valor);
  expect(erro).toBeInstanceOf(Error);
  return (erro as Error).message;
}

describe('AuthService.solicitarLink com o client do Supabase', () => {
  let contexto: Contexto;
  let uuid: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    localStorage.clear();
    contexto = configurar();
    uuid = vi.spyOn(crypto, 'randomUUID').mockReturnValue(TOKEN);
  });

  afterEach(() => {
    uuid.mockRestore();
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

  it.each([
    'fulano@gmail.com',
    'fulano@utfpr.edu.br',
    'fulano@alunos.utfpr.edu.br.x.com',
  ])('CA9: rejeita %s sem chamar o client', async (email) => {
    const erro = await firstValueFrom(contexto.service.solicitarLink(email)).catch(
      (valor: unknown) => valor,
    );

    expect(erro).toBeInstanceOf(EmailNaoPermitidoError);
    expect(contexto.cliente.signInWithOtp).not.toHaveBeenCalled();
  });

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

describe('AuthService.confirmarLink como shim da Tarefa 4', () => {
  let contexto: Contexto;
  let uuid: ReturnType<typeof vi.spyOn>;
  let gravar: ReturnType<typeof vi.spyOn> | undefined;

  beforeEach(() => {
    localStorage.clear();
    gravar = undefined;
    contexto = configurar();
    uuid = vi.spyOn(crypto, 'randomUUID').mockReturnValue(TOKEN);
  });

  afterEach(() => {
    gravar?.mockRestore();
    uuid.mockRestore();
    localStorage.clear();
  });

  it('CA9: o token gerado não é o e-mail, vale uma vez e não grava sessão nem magicLinks', async () => {
    gravar = vi.spyOn(Storage.prototype, 'setItem');
    await solicitar(contexto.service, EMAIL);

    expect(TOKEN).not.toBe(EMAIL);
    expect(await confirmar(contexto.service, TOKEN)).toBe('valido');
    expect(await confirmar(contexto.service, TOKEN)).toBe('invalido');
    expect(await confirmar(contexto.service, EMAIL)).toBe('invalido');
    expect(gravar).not.toHaveBeenCalledWith('munte.sessao', expect.any(String));
    expect(localStorage.getItem('munte.sessao')).toBeNull();
    expect(contexto.cliente.signInWithOtp).toHaveBeenCalledTimes(1);
  });

  it('CA9: com token inválido o acesso fica bloqueado e um novo link pode ser pedido', async () => {
    expect(await confirmar(contexto.service, 'token-adulterado')).toBe('invalido');
    expect(localStorage.getItem('munte.sessao')).toBeNull();

    await solicitar(contexto.service, EMAIL);

    expect(await confirmar(contexto.service, TOKEN)).toBe('valido');
    expect(contexto.cliente.signInWithOtp).toHaveBeenCalledTimes(1);
  });
});

describe('SUPABASE_CLIENT', () => {
  it('não é providedIn: root: sem provider o token não pode ser injetado', () => {
    TestBed.configureTestingModule({});

    expect(() => TestBed.inject(SUPABASE_CLIENT)).toThrow(/No provider.*SUPABASE_CLIENT/);
  });
});
