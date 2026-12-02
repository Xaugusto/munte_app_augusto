import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Neighborhood, PickupPoint } from '../models/neighborhood';
import { converterFalhaDeRede } from './falha-de-rede';

// As linhas como o Supabase devolve (snake_case). A tradução para o modelo do app fica aqui,
// para as telas não mudarem com a troca do json-server pelo Supabase (#47).
interface LinhaPonto {
  id: string;
  neighborhood_id: string;
  label: string;
  sort_order: number;
  cep: string | null;
}

interface LinhaBairro {
  id: string;
  name: string;
  pickup_points: LinhaPonto[];
}

@Injectable({ providedIn: 'root' })
export class NeighborhoodService {
  private readonly http = inject(HttpClient);

  // Bairros já com os seus pontos: a REST do Supabase embute pickup_points pela chave estrangeira
  // neighborhood_id. Sem resposta do servidor, o erro vira FalhaDeRedeError (CA8 da US02).
  listar(): Observable<Neighborhood[]> {
    return this.http
      .get<LinhaBairro[]>(`${API_URL}/neighborhoods`, {
        params: {
          select: 'id,name,pickup_points(id,neighborhood_id,label,sort_order,cep)',
          order: 'id.asc',
        },
      })
      .pipe(
        map((linhas) => linhas.map(paraBairro)),
        converterFalhaDeRede(),
      );
  }
}

function paraBairro(linha: LinhaBairro): Neighborhood {
  return {
    id: linha.id,
    name: linha.name,
    pickupPoints: [...linha.pickup_points]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(paraPonto),
  };
}

function paraPonto(linha: LinhaPonto): PickupPoint {
  const ponto: PickupPoint = {
    id: linha.id,
    neighborhoodId: linha.neighborhood_id,
    label: linha.label,
    order: linha.sort_order,
  };
  return linha.cep === null ? ponto : { ...ponto, cep: linha.cep };
}
