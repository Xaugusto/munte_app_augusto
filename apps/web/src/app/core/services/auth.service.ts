import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, from, map, of, throwError } from 'rxjs';
import { SUPABASE_CLIENT } from './supabase-client';

const DOMINIO_PERMITIDO = '@alunos.utfpr.edu.br';
const CHAVE_DA_SESSAO = 'munte.sessao';

export interface Sessao {
  email: string;
}

export type ResultadoDaConfirmacao = 'valido' | 'invalido' | 'expirado';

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

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly supabase = inject(SUPABASE_CLIENT, { optional: true });
  private tokenEfemo: string | null = null;

  // TODO #25: a sessão fica no localStorage; na Entrega 3 passa a vir do Supabase Auth.
  private readonly sessaoAtual = signal<Sessao | null>(this.lerSessao());
  readonly sessao = this.sessaoAtual.asReadonly();
  readonly autenticado = computed(() => this.sessao() !== null);

  solicitarLink(email: string): Observable<string> {
    const emailNormalizado = email.trim().toLowerCase();
    // TODO #49: a restrição de domínio no Supabase depende de allowlist configurada no painel.
    if (!this.dominioPermitido(emailNormalizado)) {
      return throwError(() => new EmailNaoPermitidoError());
    }

    if (!this.supabase) {
      return throwError(() => new FalhaDeRedeError());
    }

    const token = crypto.randomUUID();
    const urlDeRetorno = '/auth/callback';
    this.tokenEfemo = token;
    // TODO #48: o envio para e-mails institucionais depende de SMTP próprio no painel.
    const envio: Promise<{ error: unknown }> = this.supabase.auth
      .signInWithOtp({
        email: emailNormalizado,
        options: { emailRedirectTo: `${window.location.origin}${urlDeRetorno}` },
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
        return `${urlDeRetorno}?token=${token}`;
      }),
    );
  }

  confirmarLink(token: string): Observable<ResultadoDaConfirmacao> {
    const valido = token.length > 0 && token === this.tokenEfemo;
    this.tokenEfemo = null;
    return of<ResultadoDaConfirmacao>(valido ? 'valido' : 'invalido');
  }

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
