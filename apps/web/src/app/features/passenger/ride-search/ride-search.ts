import { Component, computed, effect, inject, linkedSignal, untracked } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Observable, map, of, switchMap } from 'rxjs';
import { PickupPoint } from '../../../core/models/neighborhood';
import { FiltroBusca, RideDirection, RideOffer } from '../../../core/models/ride-offer';
import { FiltroBuscaService } from '../../../core/services/filtro-busca.service';
import { NeighborhoodService } from '../../../core/services/neighborhood.service';
import { RideOfferService } from '../../../core/services/ride-offer.service';
import { RideOfferCard } from '../ride-offer-card/ride-offer-card';
import { RideSearchFilter } from '../ride-search-filter/ride-search-filter';

// O que a busca tem para mostrar: nada ainda (sem bairro) ou as ofertas do filtro.
type ResultadoBusca = { estado: 'sem-bairro' } | { estado: 'ok'; ofertas: RideOffer[] };

// O estado inicial do CA4: "Ida" marcado e nenhum bairro escolhido.
const FILTRO_INICIAL: FiltroBusca = { direction: 'outbound', neighborhoodId: '' };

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
  private readonly filtroBuscaService = inject(FiltroBuscaService);
  private readonly router = inject(Router);

  // TODO #35: bairros e pontos de exemplo do json-server, e não os 23 bairros reais da RN02.
  // Sem initialValue: undefined quer dizer que a lista ainda não chegou; [] é uma lista que
  // chegou vazia.
  private readonly bairrosRecebidos = toSignal(inject(NeighborhoodService).listar());
  protected readonly neighborhoods = computed(() => this.bairrosRecebidos() ?? []);

  // O último filtro deste navegador (CA7), lido uma vez ao abrir a busca.
  private readonly filtroLembrado = this.filtroBuscaService.ler();

  // Muda uma única vez, quando a primeira lista chega: as emissões seguintes não mudam o booleano.
  private readonly bairrosChegaram = computed(() => this.bairrosRecebidos() !== undefined);

  // O filtro lembrado conferido contra a primeira lista que chegou: undefined enquanto ela não
  // chegou, null se não há lembrança ou se o bairro dela não existe mais (abre como no CA4). A
  // lista é lida fora do rastreio, para uma nova emissão não refazer a conferência.
  private readonly lembradoConferido = computed<FiltroBusca | null | undefined>(() => {
    if (!this.bairrosChegaram()) {
      return undefined;
    }
    const lembrado = this.filtroLembrado;
    const bairroExiste = untracked(this.neighborhoods).some(
      (neighborhood) => neighborhood.id === lembrado?.neighborhoodId,
    );
    return lembrado && bairroExiste ? lembrado : null;
  });

  // O filtro da busca: o RideSearchFilter edita estes signals pelo [(…)] (ID12). Eles partem do
  // estado inicial do CA4 e recebem o filtro lembrado uma vez, quando a conferência fica pronta,
  // só no campo que o carona ainda não mexeu (o que ainda está no valor inicial). Depois, valem o
  // que o carona escolhe.
  protected readonly direction = linkedSignal<FiltroBusca | null | undefined, RideDirection>({
    source: this.lembradoConferido,
    computation: (lembrado, anterior) => {
      const atual = anterior?.value ?? FILTRO_INICIAL.direction;
      return lembrado && atual === FILTRO_INICIAL.direction ? lembrado.direction : atual;
    },
  });
  protected readonly neighborhoodId = linkedSignal<FiltroBusca | null | undefined, string>({
    source: this.lembradoConferido,
    computation: (lembrado, anterior) => {
      const atual = anterior?.value ?? FILTRO_INICIAL.neighborhoodId;
      return lembrado && atual === FILTRO_INICIAL.neighborhoodId ? lembrado.neighborhoodId : atual;
    },
  });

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

  constructor() {
    // Cada filtro com bairro escolhido fica lembrado neste navegador (CA7, ID13). Sem bairro
    // não há o que lembrar: o "Limpar filtro" apaga a lembrança, e ela não volta.
    effect(() => {
      const filtro = this.filtro();
      if (filtro.neighborhoodId) {
        this.filtroBuscaService.lembrar(filtro);
      }
    });
    // O bairro lembrado não existe mais na lista que chegou: a lembrança é apagada, para o que
    // está gravado bater com a tela do CA4. Antes da lista chegar não há o que conferir.
    effect(() => {
      if (this.filtroLembrado && this.lembradoConferido() === null) {
        this.filtroBuscaService.esquecer();
      }
    });
  }

  // O atalho do CA2 leva sempre ao sentido oposto ao escolhido.
  protected readonly rotuloDoSentidoOposto = computed(() =>
    this.direction() === 'outbound' ? 'Volta' : 'Ida',
  );

  // Troca o sentido e mantém o bairro: a troca de filtro já busca de novo (CA5).
  protected alternarSentido(): void {
    this.direction.update((direction) => (direction === 'outbound' ? 'return' : 'outbound'));
  }

  // Volta ao estado inicial do CA4: "Ida" marcado e nenhum bairro escolhido, e esquece o filtro
  // lembrado (CA7).
  protected limparFiltro(): void {
    this.direction.set(FILTRO_INICIAL.direction);
    this.neighborhoodId.set(FILTRO_INICIAL.neighborhoodId);
    this.filtroBuscaService.esquecer();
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
