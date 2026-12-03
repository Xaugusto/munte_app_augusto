import { KeyValuePipe } from '@angular/common';
import { Component, OnInit, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RideOfferDetalhada } from '../../../core/models/ride-offer';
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
}
