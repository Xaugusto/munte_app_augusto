import { FormControl } from '@angular/forms';
import {
  mensagensDeErroDaOferta,
  validadoresDasObservacoes,
  validadoresDasVagas,
  validadoresDoHorario,
} from './regras-da-oferta';

// As regras da US01 vivem aqui, e a publicação e a edição as importam (sem cópia).
describe('regras da oferta (US01)', () => {
  it('horário: obrigatório e no futuro', () => {
    expect(new FormControl('', validadoresDoHorario).errors).toEqual({ required: true });
    expect(new FormControl('2000-01-01T10:00', validadoresDoHorario).errors).toEqual({
      horarioFuturo: true,
    });
    expect(new FormControl('2999-01-01T10:00', validadoresDoHorario).errors).toBeNull();
  });

  it('vagas: obrigatório, de 1 a 4', () => {
    expect(new FormControl(null, validadoresDasVagas).errors).toEqual({ required: true });
    expect(new FormControl(0, validadoresDasVagas).hasError('min')).toBe(true);
    expect(new FormControl(5, validadoresDasVagas).hasError('max')).toBe(true);
    expect(new FormControl(1, validadoresDasVagas).errors).toBeNull();
    expect(new FormControl(4, validadoresDasVagas).errors).toBeNull();
  });

  it('observações: até 200 caracteres', () => {
    expect(new FormControl('a'.repeat(200), validadoresDasObservacoes).errors).toBeNull();
    expect(new FormControl('a'.repeat(201), validadoresDasObservacoes).hasError('maxlength')).toBe(
      true,
    );
  });

  it('mensagens da US01', () => {
    expect(mensagensDeErroDaOferta).toEqual({
      required: 'preenchimento obrigatório',
      min: 'mínimo 1 vaga',
      max: 'máximo 4 vagas',
      horarioFuturo: 'precisa ser no futuro',
      maxlength: 'máximo 200 caracteres',
    });
  });
});
