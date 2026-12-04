import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { RideOfferDetalhada } from '../models/ride-offer';
import { RideOfferService } from '../services/ride-offer.service';

// Busca a oferta do :id antes de a tela abrir (ID19). Oferta que não existe (ou foi excluída)
// leva direto à página não encontrada (US17 CA8). Falhas da busca seguem como estão.
export const rideOfferResolver: ResolveFn<RideOfferDetalhada> = (route) => {
  const router = inject(Router);
  return inject(RideOfferService)
    .buscarPorId(route.paramMap.get('id')!)
    .pipe(
      map((oferta) => oferta ?? new RedirectCommand(router.parseUrl('/pagina-nao-encontrada'))),
    );
};
