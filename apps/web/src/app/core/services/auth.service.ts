import { Injectable, computed, inject, signal } from '@angular/core';
import type { Session } from '@supabase/supabase-js';
import { Observable, from, map, throwError } from 'rxjs';
import { SUPABASE_CLIENT } from './supabase-client';

const DOMINIO_PERMITIDO = '@alunos.utfpr.edu.br';
const CHAVE_DA_SESSAO = 'munte.sessao';

export interface Sessao {
  email: string;
}

export class EmailNaoPermitidoError extends Error {
  constructor() {
    super('e-mail não permitido');
    this.name = 'EmailNaoPermitidoError';
  }
}

export class FalhaDeRedeError extends Error {
  constructor() {
    super('Não foi possível enviar o link. Verifique sua conexão e tente novamente.');
    this.name = 'FalhaDeRedeError';
  }
}

export class MuitosPedidosError extends Error {
  constructor() {
    super('Muitos pedidos de link. Aguarde alguns minutos e tente novamente.');
    this.name = 'MuitosPedidosError';
  }
}

export class LinkInvalidoError extends Error {
  constructor() {
    super('e-mail não permitido ou link inválido');
    this.name = 'LinkInvalidoError';
  }
}

export class FalhaAoConcluirAcessoError extends Error {
  constructor() {
    super('Não foi possível concluir seu acesso. Verifique sua conexão e tente novamente.');
    this.name = 'FalhaAoConcluirAcessoError';
  }
}

export class FalhaAoSairError extends Error {
  constructor() {
    super('Não foi possível sair. Verifique sua conexão e tente novamente.');
    this.name = 'FalhaAoSairError';
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly supabase = inject(SUPABASE_CLIENT, { optional: true });
  private readonly sessaoAtual = signal<Sessao | null>(null);
  private readonly tokenAtual = signal<string | null>(null);
  private escutaDeSessaoRegistrada = false;
  private falhaDeComunicacao = false;

  readonly sessao = this.sessaoAtual.asReadonly();
  readonly autenticado = computed(() => this.sessao() !== null);
  readonly accessToken = this.tokenAtual.asReadonly();

  solicitarLink(email: string): Observable<void> {
    const emailNormalizado = email.trim().toLowerCase();
    // TODO #49: a restrição de domínio no Supabase depende de allowlist configurada no painel.
    if (!this.dominioPermitido(emailNormalizado)) {
      return throwError(() => new EmailNaoPermitidoError());
    }

    if (!this.supabase) {
      return throwError(() => new FalhaDeRedeError());
    }

    // TODO #48: o envio para e-mails institucionais depende de SMTP próprio no painel.
    const envio: Promise<{ error: unknown }> = this.supabase.auth
      .signInWithOtp({
        email: emailNormalizado,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      })
      .then(
        (resposta) => ({ error: resposta.error }),
        (erro: unknown) => ({ error: erro }),
      );

    return from(envio).pipe(
      map(({ error }) => {
        if (error) {
          throw this.traduzirErro(error);
        }
      }),
    );
  }

  async restaurarSessao(): Promise<void> {
    this.registrarEscutaDeSessao();

    if (!this.supabase) {
      this.falhaDeComunicacao = true;
      this.publicarSessao(null);
      return;
    }

    try {
      const { data, error } = await this.supabase.auth.getSession();
      this.falhaDeComunicacao = error !== null;
      this.publicarSessao(error ? null : data.session);
    } catch {
      this.falhaDeComunicacao = true;
      this.publicarSessao(null);
    }
  }

  confirmarAcesso(): Observable<void> {
    return from(this.restaurarSessao()).pipe(
      map(() => {
        if (this.linkRecusadoPelaUrl()) {
          throw new LinkInvalidoError();
        }
        if (this.sessao()) {
          return;
        }
        if (this.falhaDeComunicacao) {
          throw new FalhaAoConcluirAcessoError();
        }
        throw new LinkInvalidoError();
      }),
    );
  }

  sair(): Observable<void> {
    if (!this.supabase) {
      return throwError(() => new FalhaAoSairError());
    }

    const encerramento: Promise<{ error: unknown }> = this.supabase.auth
      .signOut()
      .then(({ error }) => ({ error }));

    return from(encerramento).pipe(
      map(({ error }) => {
        if (error) {
          throw new FalhaAoSairError();
        }
        this.publicarSessao(null);
      }),
    );
  }

  private registrarEscutaDeSessao(): void {
    if (this.escutaDeSessaoRegistrada || !this.supabase) {
      return;
    }
    this.escutaDeSessaoRegistrada = true;
    this.supabase.auth.onAuthStateChange((_evento, sessao) => {
      this.falhaDeComunicacao = false;
      this.publicarSessao(sessao);
    });
  }

  private publicarSessao(sessao: Session | null): void {
    const email = sessao?.user.email?.trim().toLowerCase() ?? '';
    if (!email || !this.dominioPermitido(email)) {
      this.sessaoAtual.set(null);
      this.tokenAtual.set(null);
      return;
    }
    this.sessaoAtual.set({ email });
    this.tokenAtual.set(sessao?.access_token ?? null);
  }

  private linkRecusadoPelaUrl(): boolean {
    const parametrosDaUrl = new URLSearchParams(window.location.search);
    const parametrosDoHash = new URLSearchParams(window.location.hash.slice(1));
    return ['error', 'error_code'].some(
      (chave) => parametrosDaUrl.has(chave) || parametrosDoHash.has(chave),
    );
  }

  // TODO #25: helper legado de munte.sessao; sai junto com o login simulado na Tarefa 8.
  private lerSessao(): Sessao | null {
    const gravada = localStorage.getItem(CHAVE_DA_SESSAO);
    return gravada ? (JSON.parse(gravada) as Sessao) : null;
  }

  private traduzirErro(erro: unknown): Error {
    const status =
      typeof erro === 'object' && erro !== null && 'status' in erro
        ? (erro as { status?: unknown }).status
        : undefined;
    return status === 429 ? new MuitosPedidosError() : new FalhaDeRedeError();
  }

  private dominioPermitido(email: string): boolean {
    const arroba = email.lastIndexOf('@');
    return arroba > 0 && email.slice(arroba) === DOMINIO_PERMITIDO;
  }
}
