import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Observable, map, of, switchMap } from 'rxjs';
import { PickupPoint } from '../../../core/models/neighborhood';
import { FiltroBusca, RideDirection, RideOffer } from '../../../core/models/ride-offer';
import { NeighborhoodService } from '../../../core/services/neighborhood.service';
import { RideOfferService } from '../../../core/services/ride-offer.service';
import { RideOfferCard } from '../ride-offer-card/ride-offer-card';
import { RideSearchFilter } from '../ride-search-filter/ride-search-filter';

// O que a busca tem para mostrar: nada ainda (sem bairro) ou as ofertas do filtro.
type ResultadoBusca = { estado: 'sem-bairro' } | { estado: 'ok'; ofertas: RideOffer[] };

// Um ponto do bairro com as ofertas que saem dele.
interface GrupoDoPonto {
  ponto: PickupPoint;
  ofertas: RideOffer[];
}

@Component({
  selector: 'app-ride-search',
  imports: [RideSearchFilter, RideOfferCard],
  templateUrl: './ride-search.html',
})
export class RideSearch {
  private readonly rideOfferService = inject(RideOfferService);
  private readonly router = inject(Router);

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

  // Os 3 pontos do bairro escolhido, na ordem dos pontos, cada um com as suas ofertas (CA1).
  // As ofertas já vêm em ordem de horário do service, e o filter mantém essa ordem.
  protected readonly grupos = computed<GrupoDoPonto[]>(() => {
    const resultado = this.resultado();
    if (resultado.estado !== 'ok') {
      return [];
    }
    const pontos =
      this.neighborhoods().find((neighborhood) => neighborhood.id === this.neighborhoodId())
        ?.pickupPoints ?? [];
    return [...pontos]
      .sort((a, b) => a.order - b.order)
      .map((ponto) => ({
        ponto,
        ofertas: resultado.ofertas.filter((oferta) => oferta.pickupPointId === ponto.id),
      }));
  });

  // O bairro não tem nenhuma oferta no sentido escolhido: no lugar dos 3 pontos, só o aviso
  // com os atalhos (CA2).
  protected readonly semResultado = computed(() => {
    const resultado = this.resultado();
    return resultado.estado === 'ok' && resultado.ofertas.length === 0;
  });

  // O atalho do CA2 leva sempre ao sentido oposto ao escolhido.
  protected readonly rotuloDoSentidoOposto = computed(() =>
    this.direction() === 'outbound' ? 'Volta' : 'Ida',
  );

  // Troca o sentido e mantém o bairro: a troca de filtro já busca de novo (CA5).
  protected alternarSentido(): void {
    this.direction.update((direction) => (direction === 'outbound' ? 'return' : 'outbound'));
  }

  // Volta ao estado inicial do CA4: "Ida" marcado e nenhum bairro escolhido.
  protected limparFiltro(): void {
    this.direction.set('outbound');
    this.neighborhoodId.set('');
  }

  // O cartão só avisa qual oferta foi tocada (ID14): a busca abre os detalhes dela (CA6).
  protected abrirOferta(id: string): void {
    void this.router.navigate(['/ofertas', id]);
  }

  private buscar(filtro: FiltroBusca): Observable<ResultadoBusca> {
    if (!filtro.neighborhoodId) {
      return of({ estado: 'sem-bairro' });
    }
    return this.rideOfferService
      .buscar(filtro)
      .pipe(map((ofertas): ResultadoBusca => ({ estado: 'ok', ofertas })));
  }
}
