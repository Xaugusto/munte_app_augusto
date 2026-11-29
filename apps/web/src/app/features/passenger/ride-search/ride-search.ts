import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RideDirection } from '../../../core/models/ride-offer';
import { NeighborhoodService } from '../../../core/services/neighborhood.service';
import { RideSearchFilter } from '../ride-search-filter/ride-search-filter';

@Component({
  selector: 'app-ride-search',
  imports: [RideSearchFilter],
  templateUrl: './ride-search.html',
})
export class RideSearch {
  // TODO #35: bairros e pontos de exemplo do json-server, e não os 23 bairros reais da RN02.
  protected readonly neighborhoods = toSignal(inject(NeighborhoodService).listar(), {
    initialValue: [],
  });

  // O filtro da busca: o RideSearchFilter edita estes signals pelo [(…)] (ID12).
  protected readonly direction = signal<RideDirection>('outbound');
  protected readonly neighborhoodId = signal('');
}
