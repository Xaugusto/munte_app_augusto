import { Component, input, model } from '@angular/core';
import { Neighborhood } from '../../../core/models/neighborhood';
import { RideDirection } from '../../../core/models/ride-offer';

// O filtro edita o sentido e o bairro do pai (ID12). Sem Reactive Forms: não há o que validar,
// só escolher.
@Component({
  selector: 'app-ride-search-filter',
  templateUrl: './ride-search-filter.html',
})
export class RideSearchFilter {
  readonly neighborhoods = input.required<Neighborhood[]>();
  readonly direction = model<RideDirection>('outbound');
  readonly neighborhoodId = model('');
}
