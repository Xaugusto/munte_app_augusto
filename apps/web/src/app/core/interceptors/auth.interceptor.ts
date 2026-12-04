import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { API_URL } from '../config/api.config';
import { AuthService, FalhaDeRedeError } from '../services/auth.service';

// Toda requisição de dados ao Supabase (API_URL = <projeto>/rest/v1) passa por aqui:
// - na ida: apikey (chave publicável) sempre e Authorization: Bearer <token> com sessão ativa;
// - na volta: 401 leva para /entrar; sem resposta do servidor (status 0) vira FalhaDeRedeError.
// Outros serviços, como o ViaCEP (VIACEP_URL), passam sem cabeçalho nenhum e sem tratamento.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(API_URL)) {
    return next(req);
  }

  const token = inject(AuthService).accessToken();
  const router = inject(Router);

  const headers: Record<string, string> = { apikey: environment.supabase.publishableKey };
  if (token !== null) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return next(req.clone({ setHeaders: headers })).pipe(
    catchError((erro: unknown) => {
      if (erro instanceof HttpErrorResponse && erro.status === 401) {
        void router.navigateByUrl('/entrar');
      }
      if (erro instanceof HttpErrorResponse && erro.status === 0) {
        return throwError(() => new FalhaDeRedeError());
      }
      return throwError(() => erro);
    }),
  );
};
