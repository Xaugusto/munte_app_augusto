import { Neighborhood, PickupPoint } from './neighborhood';

export type RideDirection = 'outbound' | 'return';

export type RideOfferStatus = 'draft' | 'available' | 'full' | 'cancelled' | 'completed';

// O filtro da busca do carona: um sentido e um bairro.
export interface FiltroBusca {
  direction: RideDirection;
  neighborhoodId: string;
}

// Sem vehicleId: o veículo da oferta só entra com a US14.
export interface RideOffer {
  id: string;
  driverId: string;
  direction: RideDirection;
  neighborhoodId: string;
  pickupPointId: string;
  departureTime: string;
  totalSeats: number;
  availableSeats: number;
  status: RideOfferStatus;
  notes: string;
  createdAt: string;
}

// O que o formulário entrega para publicar: o RideOfferService completa motorista, status,
// vagas disponíveis e createdAt. departureTime já vem em ISO.
export type NovaRideOffer = Pick<
  RideOffer,
  'direction' | 'neighborhoodId' | 'pickupPointId' | 'departureTime' | 'totalSeats' | 'notes'
>;

// O que a edição pode trocar numa oferta publicada (US17 CA2): sentido, bairro e ponto, não.
export type MudancaDaOferta = Pick<RideOffer, 'departureTime' | 'totalSeats' | 'notes'>;

// A oferta com o bairro e o ponto embutidos (o RideOfferService pede à REST do Supabase): o
// bairro vem sem a lista de pontos.
export interface RideOfferDetalhada extends RideOffer {
  neighborhood: Omit<Neighborhood, 'pickupPoints'>;
  pickupPoint: PickupPoint;
}
