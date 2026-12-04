import { DatePipe } from '@angular/common';
import { Component, ErrorHandler, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { Observable, catchError, map, of, startWith, switchMap } from 'rxjs';
import { PONTO_NA_FACULDADE } from '../../../core/config/api.config';
import { Endereco } from '../../../core/models/endereco';
import { RideOfferDetalhada } from '../../../core/models/ride-offer';
import { AuthService, FalhaDeRedeError } from '../../../core/services/auth.service';
import { EnderecoService } from '../../../core/services/endereco.service';
import {
  OfertaNaoAlteradaError,
  RideOfferService,
} from '../../../core/services/ride-offer.service';

type EstadoDoEndereco =
  | { estado: 'sem-cep' }
  | { estado: 'carregando' }
  | { estado: 'ok'; endereco: Endereco }
  | { estado: 'indisponivel' };

@Component({
  selector: 'app-ride-offer-detail',
  imports: [DatePipe, RouterLink],
  templateUrl: './ride-offer-detail.html',
})
export class RideOfferDetail {
  private readonly enderecoService = inject(EnderecoService);
  private readonly sessao = inject(AuthService).sessao;
  private readonly rideOfferService = inject(RideOfferService);
  private readonly router = inject(Router);
  private readonly errorHandler = inject(ErrorHandler);

  // A oferta, buscada pelo rideOfferResolver antes de a tela abrir, e ?publicada e ?atualizada da
  // URL, via withComponentInputBinding(). Oferta inexistente não chega aqui: vai à página não encontrada.
  readonly oferta = input.required<RideOfferDetalhada>();
  readonly publicada = input<string>();
  readonly atualizada = input<string>();

  // Endereço do ponto de encontro, consultado pelo CEP assim que a oferta chega. Fica à parte
  // da oferta: o restante dos detalhes não espera por ele.
  protected readonly endereco = toSignal(
    toObservable(this.oferta).pipe(switchMap((oferta) => this.enderecoDoPonto(oferta))),
  );

  protected readonly pontoNaFaculdade = PONTO_NA_FACULDADE;

  // "Editar" e "Excluir" só para quem publicou (o driverId é o e-mail de quem publicou, Seção 6.1)
  // e só enquanto o horário não passou (CA1, CA7). O banco repete as duas regras (RLS).
  protected readonly podeAlterar = computed(
    () =>
      this.sessao()?.email === this.oferta().driverId &&
      Date.parse(this.oferta().departureTime) > Date.now(),
  );

  // Exclusão em andamento (CA12): desliga o botão e barra um segundo pedido.
  protected readonly excluindo = signal(false);

  // O excluir falhou (CA10): sem rede, ou o banco recusou (a oferta já foi excluída ou o horário
  // passou com a tela aberta). A oferta continua na tela, com o aviso, e "Excluir" segue disponível.
  protected readonly falhaAoExcluir = signal(false);

  // Pergunta pela caixa de confirmação do navegador (CA5); recusando, nada muda. Só depois de
  // apagada a oferta vai à tela Início, que mostra "Oferta excluída.". O botão desligado não basta
  // como barreira: a guarda abaixo garante que um segundo toque não pergunta nem envia de novo.
  protected excluir(): void {
    if (this.excluindo()) return;
    if (!window.confirm('Excluir esta oferta? Ela some da busca.')) {
      return;
    }
    this.falhaAoExcluir.set(false);
    this.excluindo.set(true);
    this.rideOfferService.apagar(this.oferta().id).subscribe({
      // No sucesso, `excluindo` fica ligado: a oferta já foi apagada e a tela está de saída.
      next: () => {
        void this.router.navigateByUrl('/inicio?excluida=1');
      },
      error: (erro: unknown) => {
        this.excluindo.set(false);
        if (erro instanceof FalhaDeRedeError || erro instanceof OfertaNaoAlteradaError) {
          this.falhaAoExcluir.set(true);
          return;
        }
        this.errorHandler.handleError(erro);
      },
    });
  }

  // Ponto sem CEP não consulta o ViaCEP e não tem linha de endereço. Enquanto o ViaCEP não
  // responde, a linha mostra a espera (startWith). CEP que o ViaCEP não conhece (null) e qualquer
  // falha da consulta dão o mesmo aviso. O catchError fica neste fluxo interno: a falha vira
  // estado, sem derrubar o signal nem a tela.
  private enderecoDoPonto(oferta: RideOfferDetalhada): Observable<EstadoDoEndereco> {
    const cep = oferta.pickupPoint.cep;
    if (!cep) {
      return of<EstadoDoEndereco>({ estado: 'sem-cep' });
    }
    return this.enderecoService.buscarPorCep(cep).pipe(
      map((endereco): EstadoDoEndereco =>
        endereco ? { estado: 'ok', endereco } : { estado: 'indisponivel' },
      ),
      catchError(() => of<EstadoDoEndereco>({ estado: 'indisponivel' })),
      startWith<EstadoDoEndereco>({ estado: 'carregando' }),
    );
  }
}
