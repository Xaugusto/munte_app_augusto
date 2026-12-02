import {
  Component,
  computed,
  effect,
  inject,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  Observable,
  OperatorFunction,
  catchError,
  filter,
  map,
  of,
  startWith,
  switchMap,
  throwError,
} from 'rxjs';
import { PickupPoint } from '../../../core/models/neighborhood';
import { FiltroBusca, RideDirection, RideOffer } from '../../../core/models/ride-offer';
import { FalhaDeRedeError } from '../../../core/services/auth.service';
import { FiltroBuscaService } from '../../../core/services/filtro-busca.service';
import { NeighborhoodService } from '../../../core/services/neighborhood.service';
import { RideOfferService } from '../../../core/services/ride-offer.service';
import { RideOfferCard } from '../ride-offer-card/ride-offer-card';
import { RideSearchFilter } from '../ride-search-filter/ride-search-filter';

// O que a busca tem para mostrar: nada ainda (sem bairro), a espera pela resposta do servidor
// (CA9), as ofertas do filtro ou o aviso de que o servidor não respondeu (CA8).
type ResultadoBusca =
  | { estado: 'sem-bairro' }
  | { estado: 'carregando' }
  | { estado: 'ok'; ofertas: RideOffer[] }
  | { estado: 'erro' };

// O estado inicial do CA4: "Ida" marcado e nenhum bairro escolhido.
const FILTRO_INICIAL: FiltroBusca = { direction: 'outbound', neighborhoodId: '' };

// Sem resposta do servidor, a carga vira o valor que avisa a falha (CA8), e o fluxo continua vivo.
// Outro erro segue como está: o CA8 trata só a falha que o navegador reporta.
function avisarFalhaDeRede<T, A>(aviso: A): OperatorFunction<T, T | A> {
  return catchError((erro: unknown) =>
    erro instanceof FalhaDeRedeError ? of(aviso) : throwError(() => erro),
  );
}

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
  private readonly neighborhoodService = inject(NeighborhoodService);
  private readonly rideOfferService = inject(RideOfferService);
  private readonly filtroBuscaService = inject(FiltroBuscaService);
  private readonly router = inject(Router);

  // Sobe a cada "Tentar novamente" (CA8) e refaz o que falhou. Não faz parte do filtro: não vai
  // para a lembrança (CA7) nem para a busca no servidor.
  private readonly tentativa = signal(0);

  // TODO #35: bairros e pontos de exemplo do Supabase (supabase/schema.sql), e não os 23 bairros reais da RN02.
  // Sem initialValue: undefined quer dizer que a lista ainda não chegou; null, que o servidor não
  // respondeu (CA8); [] é uma lista que chegou vazia. Cada "Tentar novamente" pede a lista de
  // novo só enquanto ela não chegou, e volta a "não chegou" até a resposta vir: o aviso de falha
  // dá lugar à espera (CA9).
  private readonly bairrosRecebidos = toSignal(
    toObservable(this.tentativa).pipe(
      filter((): boolean => !this.bairrosChegaram()),
      switchMap(() =>
        this.neighborhoodService.listar().pipe(avisarFalhaDeRede(null), startWith(undefined)),
      ),
    ),
  );
  protected readonly neighborhoods = computed(() => this.bairrosRecebidos() ?? []);

  // O último filtro deste navegador (CA7), lido uma vez ao abrir a busca.
  private readonly filtroLembrado = this.filtroBuscaService.ler();

  // Muda uma única vez, quando a primeira lista chega: as emissões seguintes não mudam o booleano.
  // A falha (null) não é chegada: o filtro lembrado espera a lista do "Tentar novamente".
  private readonly bairrosChegaram = computed(() => Array.isArray(this.bairrosRecebidos()));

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

  // O que dispara a busca: o filtro ou um "Tentar novamente" (CA8), que busca de novo com o
  // mesmo filtro.
  private readonly pedido = computed(() => ({
    filtro: this.filtro(),
    tentativa: this.tentativa(),
  }));

  // Cada troca de filtro busca de novo, sem botão de confirmar (CA5); o switchMap cancela a
  // busca anterior (ID25). Sem bairro, não há o que buscar.
  protected readonly resultado = toSignal(
    toObservable(this.pedido).pipe(switchMap(({ filtro }) => this.buscar(filtro))),
    { initialValue: { estado: 'sem-bairro' } as ResultadoBusca },
  );

  // O servidor não respondeu ao carregar os bairros ou as ofertas (CA8).
  protected readonly falhou = computed(
    () => this.bairrosRecebidos() === null || this.resultado().estado === 'erro',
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

  // A busca está esperando a resposta do servidor (CA9): a lista de bairros, que ainda não chegou
  // (undefined; a falha, null, é o aviso do CA8), ou as ofertas do bairro escolhido, e aí o
  // resultado anterior já não vale. Enquanto os bairros não chegam, o filtro fica como está: o
  // lembrado só é aplicado quando a lista chega (CA7).
  protected readonly carregando = computed(
    () =>
      this.bairrosRecebidos() === undefined ||
      (this.neighborhoodId() !== '' && this.resultado().estado === 'carregando'),
  );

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

  // Refaz o que falhou (CA8), sem mexer no filtro: os bairros, se a lista não chegou, e a busca
  // com o filtro marcado.
  protected tentarDeNovo(): void {
    this.tentativa.update((tentativa) => tentativa + 1);
  }

  // O cartão só avisa qual oferta foi tocada (ID14): a busca abre os detalhes dela (CA6).
  protected abrirOferta(id: string): void {
    void this.router.navigate(['/ofertas', id]);
  }

  private buscar(filtro: FiltroBusca): Observable<ResultadoBusca> {
    if (!filtro.neighborhoodId) {
      return of({ estado: 'sem-bairro' });
    }
    // O tratamento da falha fica aqui dentro, para o switchMap seguir buscando depois dela. Cada
    // busca começa pela espera (CA9): até a resposta chegar, a tela não mostra o resultado de um
    // filtro anterior.
    return this.rideOfferService.buscar(filtro).pipe(
      map((ofertas): ResultadoBusca => ({ estado: 'ok', ofertas })),
      avisarFalhaDeRede<ResultadoBusca, ResultadoBusca>({ estado: 'erro' }),
      startWith<ResultadoBusca>({ estado: 'carregando' }),
    );
  }
}
