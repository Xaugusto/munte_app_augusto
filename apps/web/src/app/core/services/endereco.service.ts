import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { VIACEP_URL } from '../config/api.config';
import { Endereco } from '../models/endereco';

@Injectable({ providedIn: 'root' })
export class EnderecoService {
  private readonly http = inject(HttpClient);

  // cep só com dígitos. Da resposta do ViaCEP, fica só o que a tela usa.
  buscarPorCep(cep: string): Observable<Endereco> {
    return this.http
      .get<Endereco>(`${VIACEP_URL}/${cep}/json/`)
      .pipe(
        map(({ logradouro, bairro, localidade, uf }) => ({ logradouro, bairro, localidade, uf })),
      );
  }
}
