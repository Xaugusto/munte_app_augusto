import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom, of, throwError } from 'rxjs';
import { FalhaDeRedeError } from './auth.service';
import { converterFalhaDeRede } from './falha-de-rede';

describe('converterFalhaDeRede', () => {
  it('CA8: sem resposta do servidor (status 0) o erro vira FalhaDeRedeError', async () => {
    const semResposta = new HttpErrorResponse({ status: 0, error: new ProgressEvent('error') });

    const resultado = firstValueFrom(
      throwError(() => semResposta).pipe(converterFalhaDeRede<string>()),
    );

    await expect(resultado).rejects.toBeInstanceOf(FalhaDeRedeError);
  });

  it('CA8: resposta de erro do servidor (500) não vira FalhaDeRedeError e passa como está', async () => {
    const erroDoServidor = new HttpErrorResponse({ status: 500, statusText: 'Server Error' });

    const erro: unknown = await firstValueFrom(
      throwError(() => erroDoServidor).pipe(converterFalhaDeRede<string>()),
    ).catch((e: unknown) => e);

    expect(erro).toBe(erroDoServidor);
  });

  it('CA8: erro que não é HTTP passa como está', async () => {
    const outro = new Error('outro');

    const erro: unknown = await firstValueFrom(
      throwError(() => outro).pipe(converterFalhaDeRede<string>()),
    ).catch((e: unknown) => e);

    expect(erro).toBe(outro);
  });

  it('CA8: o valor de uma resposta que chegou passa como está', async () => {
    expect(await firstValueFrom(of('ok').pipe(converterFalhaDeRede<string>()))).toBe('ok');
  });
});
