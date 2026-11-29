import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Observable, map, of, switchMap } from 'rxjs';
import { FiltroBusca, RideDirection, RideOffer } from '../../../core/models/ride-offer';
import { NeighborhoodService } from '../../../core/services/neighborhood.service';
import { RideOfferService } from '../../../core/services/ride-offer.service';
import { RideSearchFilter } from '../ride-search-filter/ride-search-filter';

// O que a busca tem para mostrar: nada ainda (sem bairro) ou as ofertas do filtro.
type ResultadoBusca = { estado: 'sem-bairro' } | { estado: 'ok'; ofertas: RideOffer[] };

@Component({
  selector: 'app-ride-search',
  imports: [RideSearchFilter],
  templateUrl: './ride-search.html',
})
export class RideSearch {
  private readonly rideOfferService = inject(RideOfferService);

  // TODO #35: bairros e pontos de exemplo do json-server, e não os 23 bairros reais da RN02.
  protected readonly neighborhoods = toSignal(inject(NeighborhoodService).listar(), {
    initialValue: [],
  });

  // O filtro da busca: o RideSearchFilter edita estes signals pelo [(…)] (ID12).
  protected readonly direction = signal<RideDirection>('outbound');
  protected readonly neighborhoodId = signal('');

  private readonly filtro = computed<FiltroBusca>(() => ({
    direction: this.direction(),
    neighborhoodId: this.neighborhoodId(),
  }));

  // Cada troca de filtro busca de novo, sem botão de confirmar (CA5); o switchMap cancela a
  // busca anterior (ID25). Sem bairro, não há o que buscar.
  protected readonly resultado = toSignal(
    toObservable(this.filtro).pipe(switchMap((filtro) => this.buscar(filtro))),
    { initialValue: { estado: 'sem-bairro' } as ResultadoBusca },
  );

  private buscar(filtro: FiltroBusca): Observable<ResultadoBusca> {
    if (!filtro.neighborhoodId) {
      return of({ estado: 'sem-bairro' });
    }
    return this.rideOfferService
      .buscar(filtro)
      .pipe(map((ofertas): ResultadoBusca => ({ estado: 'ok', ofertas })));
  }
}
