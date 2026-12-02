import { HttpErrorResponse } from '@angular/common/http';
import { MonoTypeOperatorFunction, catchError, throwError } from 'rxjs';
import { FalhaDeRedeError } from './auth.service';

// Status 0: a requisição não chegou a ter resposta (rede fora ou Supabase fora do ar). Esse
// erro vira FalhaDeRedeError, para o componente não conhecer HTTP; os demais passam como estão.
// O authInterceptor já converte o status 0 das chamadas ao Supabase; este operador continua nos
// services para quem os usar sem o interceptor (ex.: testes). O AuthService tem a regra própria (#36).
export function converterFalhaDeRede<T>(): MonoTypeOperatorFunction<T> {
  return catchError((erro: unknown) =>
    throwError(() =>
      erro instanceof HttpErrorResponse && erro.status === 0 ? new FalhaDeRedeError() : erro,
    ),
  );
}
