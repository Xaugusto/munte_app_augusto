import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RideOffer } from '../../../core/models/ride-offer';
import { RideOfferCard } from './ride-offer-card';

// Horário montado em hora local para o texto formatado não depender do fuso da máquina.
const SAIDA = new Date(2026, 11, 1, 7, 30);

function oferta(mudancas: Partial<RideOffer> = {}): RideOffer {
  return {
    id: '7',
    driverId: 'fulano@alunos.utfpr.edu.br',
    direction: 'outbound',
    neighborhoodId: '1',
    pickupPointId: '2',
    departureTime: SAIDA.toISOString(),
    totalSeats: 3,
    availableSeats: 3,
    status: 'available',
    notes: '',
    createdAt: '2026-11-24T12:00:00.000Z',
    ...mudancas,
  };
}

describe('RideOfferCard (cartão de uma oferta)', () => {
  let fixture: ComponentFixture<RideOfferCard>;

  function mostrar(valor: RideOffer): HTMLButtonElement {
    fixture.componentRef.setInput('oferta', valor);
    fixture.detectChanges();
    const cartao = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button',
    );
    expect(cartao, 'cartão').toBeTruthy();
    return cartao!;
  }

  // O texto que o usuário lê no cartão, com os espaços normalizados. Cada informação é procurada
  // nele como texto contido, sem depender de como o cartão divide as informações em elementos.
  function texto(cartao: HTMLElement): string {
    return (cartao.textContent ?? '').replace(/\s+/g, ' ').trim();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(RideOfferCard);
  });

  it('CA1: mostra o e-mail do motorista, o horário em "dd/MM às HH:mm" e as vagas livres no plural', () => {
    const cartao = texto(mostrar(oferta({ availableSeats: 3 })));

    expect(cartao).toContain('fulano@alunos.utfpr.edu.br');
    expect(cartao).toContain('01/12 às 07:30');
    expect(cartao).toContain('3 vagas');
  });

  it('CA1: com uma vaga livre, mostra "1 vaga", no singular', () => {
    const cartao = texto(mostrar(oferta({ availableSeats: 1 })));

    expect(cartao).toContain('fulano@alunos.utfpr.edu.br');
    expect(cartao).toContain('01/12 às 07:30');
    expect(cartao).toContain('1 vaga');
    expect(cartao).not.toContain('vagas');
  });

  it('é um botão comum, alcançável pelo teclado, e não um botão de envio', () => {
    const cartao = mostrar(oferta());

    expect(cartao.type).toBe('button');
  });

  it('CA6: tocar no cartão avisa o pai com o id da oferta (selecionada)', () => {
    const selecionadas: string[] = [];
    fixture.componentInstance.selecionada.subscribe((id) => selecionadas.push(id));
    const cartao = mostrar(oferta({ id: '7' }));

    cartao.click();

    expect(selecionadas).toEqual(['7']);
  });
});
