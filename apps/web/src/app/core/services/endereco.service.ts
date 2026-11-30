import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { VIACEP_URL } from '../config/api.config';
import { Endereco } from '../models/endereco';

// Resposta do ViaCEP: o endereço (com outros campos, que a tela não usa) ou, para CEP
// que não existe, { "erro": "true" }.
type RespostaDoViaCep = Endereco | { erro: 'true' };

@Injectable({ providedIn: 'root' })
export class EnderecoService {
  private readonly http = inject(HttpClient);

  // cep só com dígitos. Da resposta do ViaCEP, fica só o que a tela usa; CEP que o ViaCEP
  // não conhece vira null. Falha de rede ou HTTP segue como erro.
  buscarPorCep(cep: string): Observable<Endereco | null> {
    return this.http.get<RespostaDoViaCep>(`${VIACEP_URL}/${cep}/json/`).pipe(
      map((resposta) =>
        'erro' in resposta
          ? null
          : {
              logradouro: resposta.logradouro,
              bairro: resposta.bairro,
              localidade: resposta.localidade,
              uf: resposta.uf,
            },
      ),
    );
  }
}
