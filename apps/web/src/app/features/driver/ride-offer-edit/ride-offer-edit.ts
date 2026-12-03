import { KeyValuePipe } from '@angular/common';
import { Component, OnInit, inject, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RideOfferDetalhada } from '../../../core/models/ride-offer';
import { RideOfferService } from '../../../core/services/ride-offer.service';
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
export class RideOfferEdit implements OnInit {
  private readonly rideOfferService = inject(RideOfferService);
  private readonly router = inject(Router);

  // A oferta, buscada pelo rideOfferResolver antes de a tela abrir, via withComponentInputBinding().
  readonly oferta = input.required<RideOfferDetalhada>();

  // Só horário, vagas e observações mudam (CA2); as regras são as da publicação (US01, CA3).
  protected readonly form = new FormGroup({
    departureTime: new FormControl('', { nonNullable: true, validators: validadoresDoHorario }),
    seats: new FormControl<number | null>(null, validadoresDasVagas),
    notes: new FormControl('', { nonNullable: true, validators: validadoresDasObservacoes }),
  });

  protected readonly mensagensDeErro = mensagensDeErroDaOferta;

  // No ngOnInit, e não no construtor: o input só tem valor depois que a rota o liga (NG0950).
  ngOnInit(): void {
    const oferta = this.oferta();
    this.form.setValue({
      departureTime: paraHorarioLocal(oferta.departureTime),
      seats: oferta.totalSeats,
      notes: oferta.notes,
    });
  }

  // O botão desligado não basta: o submit do formulário (ex.: Enter) chega aqui sem passar por ele.
  protected salvar(): void {
    if (this.form.invalid) return;

    // Daqui em diante o formulário é válido (CA3): as vagas já estão preenchidas.
    const { departureTime, seats, notes } = this.form.getRawValue();
    const id = this.oferta().id;
    this.rideOfferService
      .atualizar(id, {
        // O datetime-local entrega "AAAA-MM-DDTHH:mm" em hora local; new Date lê assim e o ISO sai em UTC.
        departureTime: new Date(departureTime).toISOString(),
        totalSeats: seats as number,
        notes,
      })
      .subscribe(() => {
        void this.router.navigate(['/ofertas', id], { queryParams: { atualizada: 1 } });
      });
  }
}
