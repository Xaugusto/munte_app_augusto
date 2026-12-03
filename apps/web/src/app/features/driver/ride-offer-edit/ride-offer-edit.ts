import { KeyValuePipe } from '@angular/common';
import { Component, ErrorHandler, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PodeSair } from '../../../core/guards/confirmar-descarte.guard';
import { RideOfferDetalhada } from '../../../core/models/ride-offer';
import { FalhaDeRedeError } from '../../../core/services/auth.service';
import {
  OfertaNaoAlteradaError,
  RideOfferService,
} from '../../../core/services/ride-offer.service';
import {
  mensagensDeErroDaOferta,
  validadoresDasObservacoes,
  validadoresDasVagas,
  validadoresDoHorario,
} from '../ride-offer-form/regras-da-oferta';

// Texto "AAAA-MM-DDTHH:mm" que o <input type="datetime-local"> espera, montado com as partes
// LOCAIS da data: o toISOString daria o horário em UTC, e o motorista veria outra hora.
function paraHorarioLocal(iso: string): string {
  const data = new Date(iso);
  const doisDigitos = (n: number) => String(n).padStart(2, '0');
  return (
    `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}` +
    `T${doisDigitos(data.getHours())}:${doisDigitos(data.getMinutes())}`
  );
}

@Component({
  selector: 'app-ride-offer-edit',
  imports: [ReactiveFormsModule, KeyValuePipe],
  templateUrl: './ride-offer-edit.html',
})
export class RideOfferEdit implements OnInit, PodeSair {
  private readonly rideOfferService = inject(RideOfferService);
  private readonly router = inject(Router);
  private readonly errorHandler = inject(ErrorHandler);

  // A oferta, buscada pelo rideOfferResolver antes de a tela abrir, via withComponentInputBinding().
  readonly oferta = input.required<RideOfferDetalhada>();

  // Só horário, vagas e observações mudam (CA2); as regras são as da publicação (US01, CA3).
  protected readonly form = new FormGroup({
    departureTime: new FormControl('', { nonNullable: true, validators: validadoresDoHorario }),
    seats: new FormControl<number | null>(null, validadoresDasVagas),
    notes: new FormControl('', { nonNullable: true, validators: validadoresDasObservacoes }),
  });

  protected readonly mensagensDeErro = mensagensDeErroDaOferta;

  // O salvar falhou (CA10): sem rede, ou o banco recusou (a oferta foi excluída ou o horário
  // passou com a tela aberta). Os campos ficam como estavam, com o aviso.
  protected readonly falhaDeRede = signal(false);

  // Envio em andamento (CA11): desliga o botão e barra um segundo envio.
  protected readonly enviando = signal(false);

  protected readonly rotuloDoBotao = computed(() => {
    if (this.enviando()) return 'Salvando…';
    return this.falhaDeRede() ? 'Tentar novamente' : 'Salvar';
  });

  // A pergunta do descarte desta tela (CA4), usada pelo "Cancelar" e pelo confirmarDescarteGuard.
  readonly mensagemDeDescarte = 'Descartar as alterações? O que você mudou será perdido.';

  // Ligado depois de salvar ou de um descarte já confirmado no "Cancelar" (CA4):
  // a saída que vem a seguir não pergunta de novo.
  private readonly saidaLiberada = signal(false);

  // No ngOnInit, e não no construtor: o input só tem valor depois que a rota o liga (NG0950).
  ngOnInit(): void {
    const oferta = this.oferta();
    this.form.setValue({
      departureTime: paraHorarioLocal(oferta.departureTime),
      seats: oferta.totalSeats,
      notes: oferta.notes,
    });
  }

  // Chamado pelo confirmarDescarteGuard (CA4): sem nada alterado, sair não pergunta.
  podeSair(): boolean {
    return this.form.pristine || this.saidaLiberada();
  }

  // "Cancelar" (CA4): pergunta só se há o que perder; recusando, fica tudo como estava.
  protected cancelar(): void {
    if (!this.podeSair() && !window.confirm(this.mensagemDeDescarte)) return;

    this.saidaLiberada.set(true);
    void this.router.navigate(['/ofertas', this.oferta().id]);
  }

  // O botão desligado não basta: o submit do formulário (ex.: Enter) chega aqui sem passar por ele.
  protected salvar(): void {
    if (this.form.invalid || this.enviando()) return;

    // Daqui em diante o formulário é válido (CA3): as vagas já estão preenchidas.
    const { departureTime, seats, notes } = this.form.getRawValue();
    const id = this.oferta().id;
    this.falhaDeRede.set(false);
    this.enviando.set(true);
    this.rideOfferService
      .atualizar(id, {
        // O datetime-local entrega "AAAA-MM-DDTHH:mm" em hora local; new Date lê assim e o ISO sai em UTC.
        departureTime: new Date(departureTime).toISOString(),
        totalSeats: seats as number,
        notes,
      })
      .subscribe({
        // No sucesso, `enviando` fica ligado: a oferta já mudou e a tela está de saída para os detalhes.
        next: () => {
          this.saidaLiberada.set(true);
          void this.router.navigate(['/ofertas', id], { queryParams: { atualizada: 1 } });
        },
        error: (erro: unknown) => {
          this.enviando.set(false);
          if (erro instanceof FalhaDeRedeError || erro instanceof OfertaNaoAlteradaError) {
            this.falhaDeRede.set(true);
            return;
          }
          this.errorHandler.handleError(erro);
        },
      });
  }
}
