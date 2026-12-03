import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Observable, of } from 'rxjs';
import { routes } from '../../../app.routes';
import { MudancaDaOferta, RideOffer, RideOfferDetalhada } from '../../../core/models/ride-offer';
import { AuthService } from '../../../core/services/auth.service';
import { EnderecoService } from '../../../core/services/endereco.service';
import { RideOfferService } from '../../../core/services/ride-offer.service';
import { RideOfferEdit } from './ride-offer-edit';

// Horários montados em hora local: o texto do datetime-local não depende do fuso da máquina.
const AGORA = new Date(2026, 10, 30, 12, 0);
const SAIDA = new Date(2026, 11, 1, 7, 30);

const OFERTA: RideOfferDetalhada = {
  id: '7',
  driverId: 'fulano@alunos.utfpr.edu.br',
  direction: 'outbound',
  neighborhoodId: '1',
  pickupPointId: '2',
  departureTime: SAIDA.toISOString(),
  totalSeats: 3,
  availableSeats: 3,
  status: 'available',
  notes: 'Espero 5 minutos',
  createdAt: '2026-11-24T12:00:00.000Z',
  neighborhood: { id: '1', name: 'Centro' },
  pickupPoint: { id: '2', neighborhoodId: '1', label: 'Igreja matriz', order: 2 },
};

let buscarPorId: ReturnType<typeof vi.fn>;
let atualizar: ReturnType<typeof vi.fn>;

function configurar(comSessao: boolean): void {
  buscarPorId = vi.fn(() => of(OFERTA));
  atualizar = vi.fn((id: string, mudanca: MudancaDaOferta): Observable<RideOffer> =>
    of({ ...OFERTA, id, ...mudanca, availableSeats: mudanca.totalSeats }),
  );
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes, withComponentInputBinding()),
      {
        provide: AuthService,
        useValue: {
          sessao: signal(comSessao ? { email: 'fulano@alunos.utfpr.edu.br' } : null),
          autenticado: signal(comSessao),
          restaurarSessao: () => Promise.resolve(),
        },
      },
      { provide: RideOfferService, useValue: { buscarPorId, atualizar } },
      // Depois de salvar, a tela de detalhes abre; a oferta de teste não tem CEP, então o
      // ViaCEP não é consultado.
      { provide: EnderecoService, useValue: { buscarPorCep: vi.fn() } },
    ],
  });
}

async function abrirEdicao(): Promise<{ harness: RouterTestingHarness; raiz: HTMLElement }> {
  configurar(true);
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl('/ofertas/7/editar');
  await harness.fixture.whenStable();
  harness.detectChanges();
  return { harness, raiz: telaDaEdicao(harness) };
}

// A rota ativa é a casca (Shell); a edição fica no <main> dela.
function telaDaEdicao(harness: RouterTestingHarness): HTMLElement {
  const tela = harness.fixture.debugElement.query(By.directive(RideOfferEdit));
  expect(tela, 'tela de edição').toBeTruthy();
  return tela.nativeElement as HTMLElement;
}

function campoPorRotulo<T extends HTMLElement>(raiz: HTMLElement, rotulo: string): T {
  const label = Array.from(raiz.querySelectorAll('label')).find(
    (l) => l.textContent?.trim() === rotulo,
  );
  expect(label, `rótulo "${rotulo}"`).toBeTruthy();
  const campo = raiz.querySelector<T>(`#${label!.htmlFor}`);
  expect(campo, `campo do rótulo "${rotulo}"`).toBeTruthy();
  return campo!;
}

// Valor do <dd> que acompanha o <dt> com o rótulo dado.
function valorDe(raiz: HTMLElement, rotulo: string): string | undefined {
  const termo = Array.from(raiz.querySelectorAll('dt')).find(
    (dt) => dt.textContent?.trim() === rotulo,
  );
  return termo?.nextElementSibling?.textContent?.replace(/\s+/g, ' ').trim();
}

function mensagemDoCampo(raiz: HTMLElement, campo: HTMLElement): string | undefined {
  const id = campo.getAttribute('aria-describedby');
  if (!id) return undefined;
  return raiz.querySelector(`#${id}`)?.textContent?.trim();
}

function botaoSalvar(raiz: HTMLElement): HTMLButtonElement {
  const botao = Array.from(raiz.querySelectorAll('button')).find(
    (b) => b.textContent?.trim() === 'Salvar',
  );
  expect(botao, 'botão "Salvar"').toBeTruthy();
  return botao!;
}

function digitar(
  harness: RouterTestingHarness,
  campo: HTMLInputElement | HTMLTextAreaElement,
  valor: string,
): void {
  campo.value = valor;
  campo.dispatchEvent(new Event('input'));
  harness.detectChanges();
}

function sair(harness: RouterTestingHarness, campo: HTMLElement): void {
  campo.dispatchEvent(new Event('blur'));
  harness.detectChanges();
}

describe('RideOfferEdit (edição da oferta, US17)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(AGORA);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('sem sessão, abrir /ofertas/<id>/editar leva à tela Entrar', async () => {
    configurar(false);
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/ofertas/7/editar');

    expect(TestBed.inject(Router).url).toBe('/entrar');
  });

  it('CA2: /ofertas/<id>/editar busca a oferta e mostra sentido, bairro e ponto só como texto, sem campo', async () => {
    const { raiz } = await abrirEdicao();

    expect(buscarPorId).toHaveBeenCalledWith('7');
    expect(TestBed.inject(Router).url).toBe('/ofertas/7/editar');
    expect(valorDe(raiz, 'Sentido')).toBe('Ida');
    expect(valorDe(raiz, 'Bairro')).toBe('Centro');
    expect(valorDe(raiz, 'Ponto')).toBe('Igreja matriz');
    expect(raiz.querySelectorAll('select, input[type="radio"]')).toHaveLength(0);
    const rotulos = Array.from(raiz.querySelectorAll('label, legend')).map((l) =>
      l.textContent?.trim(),
    );
    expect(rotulos).not.toEqual(expect.arrayContaining(['Sentido']));
    expect(rotulos).not.toEqual(expect.arrayContaining(['Bairro']));
    expect(rotulos).not.toEqual(expect.arrayContaining(['Ponto']));
  });

  it('CA2: oferta de volta mostra o sentido "Volta"', async () => {
    configurar(true);
    buscarPorId.mockReturnValue(of({ ...OFERTA, direction: 'return' }));
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/ofertas/7/editar');
    harness.detectChanges();

    expect(valorDe(telaDaEdicao(harness), 'Sentido')).toBe('Volta');
  });

  it('CA2: horário, vagas e observações vêm preenchidos com os valores atuais da oferta', async () => {
    const { raiz } = await abrirEdicao();

    const horario = campoPorRotulo<HTMLInputElement>(raiz, 'Horário');
    expect(horario.type).toBe('datetime-local');
    expect(horario.value).toBe('2026-12-01T07:30');
    const vagas = campoPorRotulo<HTMLInputElement>(raiz, 'Vagas');
    expect(vagas.type).toBe('number');
    expect(vagas.value).toBe('3');
    const observacoes = campoPorRotulo<HTMLTextAreaElement>(raiz, 'Observações');
    expect(observacoes.tagName).toBe('TEXTAREA');
    expect(observacoes.value).toBe('Espero 5 minutos');
  });

  it('CA3: recém-aberta, sem mensagem de erro e com "Salvar" ligado (a oferta atual é válida)', async () => {
    const { raiz } = await abrirEdicao();

    expect(raiz.querySelectorAll('[role="alert"]')).toHaveLength(0);
    expect(botaoSalvar(raiz).disabled).toBe(false);
  });

  // Cada caso troca um só campo; o resto continua com os valores válidos da oferta.
  describe('CA3: as mesmas regras e mensagens da publicação (US01)', () => {
    it.each([
      ['Vagas', '1'],
      ['Vagas', '4'],
      ['Horário', '2026-11-30T12:01'],
      ['Observações', ''],
      ['Observações', 'a'.repeat(200)],
    ])('aceita "%s" = %s: sem mensagem e "Salvar" ligado', async (rotulo, valor) => {
      const { harness, raiz } = await abrirEdicao();
      const campo = campoPorRotulo<HTMLInputElement>(raiz, rotulo);

      digitar(harness, campo, valor);
      sair(harness, campo);

      expect(campo.getAttribute('aria-invalid')).toBeNull();
      expect(mensagemDoCampo(raiz, campo)).toBeUndefined();
      expect(raiz.querySelectorAll('[role="alert"]')).toHaveLength(0);
      expect(botaoSalvar(raiz).disabled).toBe(false);
    });

    it.each([
      ['Horário', '', 'preenchimento obrigatório'],
      ['Horário', '2026-11-30T11:59', 'precisa ser no futuro'],
      ['Horário', '2026-11-30T12:00', 'precisa ser no futuro'],
      ['Vagas', '', 'preenchimento obrigatório'],
      ['Vagas', '0', 'mínimo 1 vaga'],
      ['Vagas', '5', 'máximo 4 vagas'],
      ['Observações', 'a'.repeat(201), 'máximo 200 caracteres'],
    ])(
      'recusa "%s" = "%s": a mensagem "%s" só aparece ao sair do campo e "Salvar" fica desligado',
      async (rotulo, valor, mensagem) => {
        const { harness, raiz } = await abrirEdicao();
        const campo = campoPorRotulo<HTMLInputElement>(raiz, rotulo);

        digitar(harness, campo, valor);

        expect(mensagemDoCampo(raiz, campo), 'antes de sair do campo').toBeUndefined();
        expect(raiz.querySelectorAll('[role="alert"]')).toHaveLength(0);
        expect(botaoSalvar(raiz).disabled).toBe(true);

        sair(harness, campo);

        expect(campo.getAttribute('aria-invalid')).toBe('true');
        expect(mensagemDoCampo(raiz, campo)).toBe(mensagem);
        expect(raiz.querySelectorAll('[role="alert"]')).toHaveLength(1);
        expect(botaoSalvar(raiz).disabled).toBe(true);
      },
    );
  });

  describe('CA2: salvar a edição', () => {
    // O datetime-local entrega o texto em hora local; o ISO esperado sai do mesmo texto pelo
    // mesmo caminho, então o teste vale em qualquer fuso da máquina.
    const HORARIO_DIGITADO = '2026-12-02T18:15';

    it('salvar envia ao service o id e os valores digitados, com o horário em ISO', async () => {
      const { harness, raiz } = await abrirEdicao();
      digitar(harness, campoPorRotulo<HTMLInputElement>(raiz, 'Horário'), HORARIO_DIGITADO);
      digitar(harness, campoPorRotulo<HTMLInputElement>(raiz, 'Vagas'), '2');
      digitar(harness, campoPorRotulo<HTMLTextAreaElement>(raiz, 'Observações'), 'Saio pontual');

      botaoSalvar(raiz).click();
      await harness.fixture.whenStable();

      expect(atualizar).toHaveBeenCalledTimes(1);
      expect(atualizar).toHaveBeenCalledWith('7', {
        departureTime: new Date(HORARIO_DIGITADO).toISOString(),
        totalSeats: 2,
        notes: 'Saio pontual',
      } satisfies MudancaDaOferta);
    });

    it('salvar sem mexer em nada envia os valores atuais da oferta', async () => {
      const { harness, raiz } = await abrirEdicao();

      botaoSalvar(raiz).click();
      await harness.fixture.whenStable();

      expect(atualizar).toHaveBeenCalledWith('7', {
        departureTime: SAIDA.toISOString(),
        totalSeats: 3,
        notes: 'Espero 5 minutos',
      } satisfies MudancaDaOferta);
    });

    it('depois de salvar, leva o motorista a /ofertas/<id>?atualizada=1', async () => {
      const { harness, raiz } = await abrirEdicao();
      digitar(harness, campoPorRotulo<HTMLInputElement>(raiz, 'Vagas'), '2');

      botaoSalvar(raiz).click();
      await harness.fixture.whenStable();

      expect(TestBed.inject(Router).url).toBe('/ofertas/7?atualizada=1');
    });

    // O Enter num campo dispara o submit do formulário sem passar pelo botão desligado.
    it('com campo inválido, o submit do formulário não chama o service', async () => {
      const { harness, raiz } = await abrirEdicao();
      digitar(harness, campoPorRotulo<HTMLInputElement>(raiz, 'Vagas'), '5');

      raiz.querySelector('form')!.dispatchEvent(new Event('submit'));
      await harness.fixture.whenStable();

      expect(atualizar).not.toHaveBeenCalled();
      expect(TestBed.inject(Router).url).toBe('/ofertas/7/editar');
    });
  });
});
