import { DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable, catchError, filter, map, of, startWith, switchMap } from 'rxjs';
import { PONTO_NA_FACULDADE } from '../../../core/config/api.config';
import { Endereco } from '../../../core/models/endereco';
import { RideOfferDetalhada } from '../../../core/models/ride-offer';
import { EnderecoService } from '../../../core/services/endereco.service';
import { RideOfferService } from '../../../core/services/ride-offer.service';

type EstadoDoEndereco =
  | { estado: 'sem-cep' }
  | { estado: 'carregando' }
  | { estado: 'ok'; endereco: Endereco }
  | { estado: 'indisponivel' };

@Component({
  selector: 'app-ride-offer-detail',
  imports: [DatePipe, RouterLink],
  templateUrl: './ride-offer-detail.html',
})
export class RideOfferDetail {
  private readonly rideOfferService = inject(RideOfferService);
  private readonly enderecoService = inject(EnderecoService);

  // Parâmetro :id da rota e ?publicada da URL, via withComponentInputBinding().
  readonly id = input.required<string>();
  readonly publicada = input<string>();

  // undefined: ainda buscando; null: a oferta não existe (CA14).
  protected readonly oferta = toSignal(
    toObservable(this.id).pipe(switchMap((id) => this.rideOfferService.buscarPorId(id))),
  );

  // Endereço do ponto de encontro, consultado pelo CEP assim que a oferta chega. Fica à parte
  // da oferta: o restante dos detalhes não espera por ele.
  protected readonly endereco = toSignal(
    toObservable(this.oferta).pipe(
      filter((oferta): oferta is RideOfferDetalhada => !!oferta),
      switchMap((oferta) => this.enderecoDoPonto(oferta)),
    ),
  );

  protected readonly pontoNaFaculdade = PONTO_NA_FACULDADE;

  // Ponto sem CEP não consulta o ViaCEP e não tem linha de endereço. Enquanto o ViaCEP não
  // responde, a linha mostra a espera (startWith). CEP que o ViaCEP não conhece (null) e qualquer
  // falha da consulta dão o mesmo aviso. O catchError fica neste fluxo interno: a falha vira
  // estado, sem derrubar o signal nem a tela.
  private enderecoDoPonto(oferta: RideOfferDetalhada): Observable<EstadoDoEndereco> {
    const cep = oferta.pickupPoint.cep;
    if (!cep) {
      return of<EstadoDoEndereco>({ estado: 'sem-cep' });
    }
    return this.enderecoService.buscarPorCep(cep).pipe(
      map((endereco): EstadoDoEndereco =>
        endereco ? { estado: 'ok', endereco } : { estado: 'indisponivel' },
      ),
      catchError(() => of<EstadoDoEndereco>({ estado: 'indisponivel' })),
      startWith<EstadoDoEndereco>({ estado: 'carregando' }),
    );
  }
}
