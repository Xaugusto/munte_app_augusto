import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Neighborhood, PickupPoint } from '../models/neighborhood';
import {
  FiltroBusca,
  NovaRideOffer,
  RideDirection,
  RideOffer,
  RideOfferDetalhada,
  RideOfferStatus,
} from '../models/ride-offer';
import { converterFalhaDeRede } from './falha-de-rede';

const URL_OFERTAS = `${API_URL}/ride_offers`;

// As linhas como o Supabase devolve (snake_case). A tradução para o modelo do app fica aqui,
// para as telas não mudarem com a troca do json-server pelo Supabase (#47).
interface LinhaOferta {
  id: string;
  driver_id: string;
  driver_email: string;
  direction: RideDirection;
  neighborhood_id: string;
  pickup_point_id: string;
  departure_time: string;
  total_seats: number;
  available_seats: number;
  status: RideOfferStatus;
  notes: string;
  created_at: string;
}

interface LinhaOfertaDetalhada extends LinhaOferta {
  neighborhood: { id: string; name: string };
  pickup_point: {
    id: string;
    neighborhood_id: string;
    label: string;
    sort_order: number;
    cep: string | null;
  };
}

@Injectable({ providedIn: 'root' })
export class RideOfferService {
  private readonly http = inject(HttpClient);

  // A oferta nasce "Disponível", com todas as vagas livres. O motorista (driver_id), o e-mail dele
  // (driver_email), o id e o created_at são preenchidos pelo banco a partir do token, e o RLS
  // confere que são os de quem está logado. Sem resposta do servidor (status 0), o erro vira
  // FalhaDeRedeError (CA11); os demais propagam como estão.
  criar(nova: NovaRideOffer): Observable<RideOffer> {
    const corpo = {
      direction: nova.direction,
      neighborhood_id: nova.neighborhoodId,
      pickup_point_id: nova.pickupPointId,
      departure_time: nova.departureTime,
      total_seats: nova.totalSeats,
      available_seats: nova.totalSeats,
      status: 'available',
      notes: nova.notes,
    };
    return this.http
      .post<LinhaOferta[]>(URL_OFERTAS, corpo, { headers: { Prefer: 'return=representation' } })
      .pipe(
        map(([criada]) => paraOferta(criada)),
        converterFalhaDeRede(),
      );
  }

  // A oferta já com o bairro e o ponto (embutidos pelas chaves estrangeiras). Oferta inexistente
  // (lista vazia) ou id que não é uuid (400, código 22P02 do Postgres) vira null (CA14).
  buscarPorId(id: string): Observable<RideOfferDetalhada | null> {
    return this.http
      .get<LinhaOfertaDetalhada[]>(URL_OFERTAS, {
        params: {
          id: `eq.${id}`,
          select:
            '*,neighborhood:neighborhoods(id,name),' +
            'pickup_point:pickup_points(id,neighborhood_id,label,sort_order,cep)',
        },
      })
      .pipe(
        map(([linha]) => (linha ? paraOfertaDetalhada(linha) : null)),
        catchError((erro: unknown) =>
          erro instanceof HttpErrorResponse && erro.status === 400 && erro.error?.code === '22P02'
            ? of(null)
            : throwError(() => erro),
        ),
      );
  }

  // As ofertas "Disponível" do sentido e do bairro, só de horário futuro e em ordem de horário,
  // filtradas pelo banco. O filtro de horário se repete aqui, para nada que já passou chegar à
  // tela mesmo que o relógio do servidor e o do navegador difiram. Sem resposta do servidor, o
  // erro vira FalhaDeRedeError (CA8 da US02).
  buscar(filtro: FiltroBusca): Observable<RideOffer[]> {
    return this.http
      .get<LinhaOferta[]>(URL_OFERTAS, {
        params: {
          select: '*',
          direction: `eq.${filtro.direction}`,
          neighborhood_id: `eq.${filtro.neighborhoodId}`,
          status: 'eq.available',
          departure_time: `gt.${new Date().toISOString()}`,
          order: 'departure_time.asc',
        },
      })
      .pipe(
        map((linhas) =>
          linhas
            .map(paraOferta)
            .filter((oferta) => Date.parse(oferta.departureTime) > Date.now()),
        ),
        converterFalhaDeRede(),
      );
  }
}

// driverId recebe o e-mail: o cartão da busca mostra o motorista assim (architecture.md §6.1).
function paraOferta(linha: LinhaOferta): RideOffer {
  return {
    id: linha.id,
    driverId: linha.driver_email,
    direction: linha.direction,
    neighborhoodId: linha.neighborhood_id,
    pickupPointId: linha.pickup_point_id,
    departureTime: linha.departure_time,
    totalSeats: linha.total_seats,
    availableSeats: linha.available_seats,
    status: linha.status,
    notes: linha.notes,
    createdAt: linha.created_at,
  };
}

function paraOfertaDetalhada(linha: LinhaOfertaDetalhada): RideOfferDetalhada {
  const bairro: Omit<Neighborhood, 'pickupPoints'> = {
    id: linha.neighborhood.id,
    name: linha.neighborhood.name,
  };
  const ponto: PickupPoint = {
    id: linha.pickup_point.id,
    neighborhoodId: linha.pickup_point.neighborhood_id,
    label: linha.pickup_point.label,
    order: linha.pickup_point.sort_order,
  };
  return {
    ...paraOferta(linha),
    neighborhood: bairro,
    pickupPoint:
      linha.pickup_point.cep === null ? ponto : { ...ponto, cep: linha.pickup_point.cep },
  };
}
