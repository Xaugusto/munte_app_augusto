import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { RideOffer } from '../../../core/models/ride-offer';

// Uma oferta no resultado da busca: motorista (o e-mail, até a #25), horário e vagas livres.
// Tocar nele só avisa o pai com o id da oferta (ID14); quem decide para onde ir é a busca.
@Component({
  selector: 'app-ride-offer-card',
  imports: [DatePipe],
  templateUrl: './ride-offer-card.html',
})
export class RideOfferCard {
  readonly oferta = input.required<RideOffer>();
  readonly selecionada = output<string>();

  protected readonly vagas = computed(() => {
    const livres = this.oferta().availableSeats;
    return `${livres} ${livres === 1 ? 'vaga' : 'vagas'}`;
  });
}
