import { ValidatorFn, Validators } from '@angular/forms';
import { horarioFuturo } from './horario-futuro.validator';

// Regras da US01 para horário, vagas e observações: a publicação e a edição (US17, CA3)
// importam daqui, para que uma mudança de regra ou de mensagem valha nas duas telas.
export const validadoresDoHorario: ValidatorFn[] = [Validators.required, horarioFuturo];

export const validadoresDasVagas: ValidatorFn[] = [
  Validators.required,
  Validators.min(1),
  Validators.max(4),
];

export const validadoresDasObservacoes: ValidatorFn[] = [Validators.maxLength(200)];

export const mensagensDeErroDaOferta: Readonly<Record<string, string>> = {
  required: 'preenchimento obrigatório',
  min: 'mínimo 1 vaga',
  max: 'máximo 4 vagas',
  horarioFuturo: 'precisa ser no futuro',
  maxlength: 'máximo 200 caracteres',
};
