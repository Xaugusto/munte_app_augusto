import { HttpErrorResponse } from '@angular/common/http';
import { MonoTypeOperatorFunction, catchError, throwError } from 'rxjs';
import { FalhaDeRedeError } from './auth.service';

// Status 0: a requisição não chegou a ter resposta (rede fora ou json-server fora do ar). Esse
// erro vira FalhaDeRedeError, para o componente não conhecer HTTP; os demais passam como estão.
// O AuthService e o RideOfferService.criar ainda têm a regra própria: a migração deles é a #36.
export function converterFalhaDeRede<T>(): MonoTypeOperatorFunction<T> {
  return catchError((erro: unknown) =>
    throwError(() =>
      erro instanceof HttpErrorResponse && erro.status === 0 ? new FalhaDeRedeError() : erro,
    ),
  );
}
