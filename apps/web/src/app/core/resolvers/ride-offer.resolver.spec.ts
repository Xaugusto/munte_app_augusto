import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RedirectCommand,
  Router,
  RouterStateSnapshot,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { Observable, firstValueFrom, isObservable, of } from 'rxjs';
import { RideOfferDetalhada } from '../models/ride-offer';
import { RideOfferService } from '../services/ride-offer.service';
import { rideOfferResolver } from './ride-offer.resolver';

const OFERTA: RideOfferDetalhada = {
  id: '7',
  driverId: 'fulano@alunos.utfpr.edu.br',
  direction: 'outbound',
  neighborhoodId: '1',
  pickupPointId: '2',
  departureTime: '2026-12-01T10:30:00.000Z',
  totalSeats: 3,
  availableSeats: 3,
  status: 'available',
  notes: '',
  createdAt: '2026-11-24T12:00:00.000Z',
  neighborhood: { id: '1', name: 'Centro' },
  pickupPoint: { id: '2', neighborhoodId: '1', label: 'Igreja matriz', order: 2 },
};

let buscarPorId: ReturnType<typeof vi.fn>;

// Roda o resolver como o Router rodaria, com o :id na rota.
async function resolver(id: string): Promise<RideOfferDetalhada | RedirectCommand> {
  const rota = { paramMap: convertToParamMap({ id }) } as ActivatedRouteSnapshot;
  const resultado = TestBed.runInInjectionContext(() =>
    rideOfferResolver(rota, {} as RouterStateSnapshot),
  );
  return isObservable(resultado)
    ? firstValueFrom(resultado as Observable<RideOfferDetalhada | RedirectCommand>)
    : (resultado as Promise<RideOfferDetalhada | RedirectCommand>);
}

describe('rideOfferResolver', () => {
  beforeEach(() => {
    buscarPorId = vi.fn();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: RideOfferService, useValue: { buscarPorId } }],
    });
  });

  it('CA8: com a oferta encontrada, devolve a oferta buscada pelo :id da rota', async () => {
    buscarPorId.mockReturnValue(of(OFERTA));

    const resultado = await resolver('7');

    expect(buscarPorId).toHaveBeenCalledWith('7');
    expect(resultado).toEqual(OFERTA);
  });

  it('CA8: com a oferta inexistente (null), redireciona para /pagina-nao-encontrada', async () => {
    buscarPorId.mockReturnValue(of(null));

    const resultado = await resolver('999');

    expect(buscarPorId).toHaveBeenCalledWith('999');
    expect(resultado).toBeInstanceOf(RedirectCommand);
    const destino = (resultado as RedirectCommand).redirectTo;
    expect(TestBed.inject(Router).serializeUrl(destino)).toBe('/pagina-nao-encontrada');
  });
});
