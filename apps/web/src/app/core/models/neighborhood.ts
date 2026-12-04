export interface PickupPoint {
  id: string;
  neighborhoodId: string;
  label: string;
  order: number;
  // TODO #35: CEPs de exemplo (reais de Curitiba), até os pontos dos 23 bairros da RN02.
  // 8 dígitos, sem hífen.
  cep?: string;
}

export interface Neighborhood {
  id: string;
  name: string;
  pickupPoints: PickupPoint[];
}
