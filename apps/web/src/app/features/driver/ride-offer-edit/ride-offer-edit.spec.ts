import { HttpErrorResponse } from '@angular/common/http';
import { ErrorHandler, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Observable, Subject, of, throwError } from 'rxjs';
import { routes } from '../../../app.routes';
import { MudancaDaOferta, RideOffer, RideOfferDetalhada } from '../../../core/models/ride-offer';
import { AuthService, FalhaDeRedeError } from '../../../core/services/auth.service';
import { EnderecoService } from '../../../core/services/endereco.service';
import {
  OfertaNaoAlteradaError,
  RideOfferService,
} from '../../../core/services/ride-offer.service';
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
let handleError: ReturnType<typeof vi.fn>;

function configurar(comSessao: boolean): void {
  buscarPorId = vi.fn(() => of(OFERTA));
  atualizar = vi.fn((id: string, mudanca: MudancaDaOferta): Observable<RideOffer> =>
    of({ ...OFERTA, id, ...mudanca, availableSeats: mudanca.totalSeats }),
  );
  handleError = vi.fn();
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
      { provide: ErrorHandler, useValue: { handleError } },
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

const MENSAGEM_DE_FALHA =
  'Não foi possível salvar a oferta. Verifique sua conexão e tente novamente.';

function alertaDeFalha(raiz: HTMLElement): HTMLElement | undefined {
  return Array.from(raiz.querySelectorAll<HTMLElement>('[role="alert"]')).find(
    (alerta) => alerta.textContent?.trim() === MENSAGEM_DE_FALHA,
  );
}

function botaoDeEnvio(raiz: HTMLElement): HTMLButtonElement {
  const botao = raiz.querySelector<HTMLButtonElement>('button[type="submit"]');
  expect(botao, 'botão de envio').toBeTruthy();
  return botao!;
}

async function clicar(harness: RouterTestingHarness, botao: HTMLButtonElement): Promise<void> {
  botao.click();
  harness.detectChanges();
  await harness.fixture.whenStable();
}

describe('RideOfferEdit: falha ao salvar (CA10)', () => {
  const HORARIO_DIGITADO = '2026-12-02T18:15';

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(AGORA);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // Altera os três campos e salva com o service falhando com o erro dado.
  async function salvarComFalha(
    erro: Error,
  ): Promise<{ harness: RouterTestingHarness; raiz: HTMLElement }> {
    const { harness, raiz } = await abrirEdicao();
    digitar(harness, campoPorRotulo<HTMLInputElement>(raiz, 'Horário'), HORARIO_DIGITADO);
    digitar(harness, campoPorRotulo<HTMLInputElement>(raiz, 'Vagas'), '2');
    digitar(harness, campoPorRotulo<HTMLTextAreaElement>(raiz, 'Observações'), 'Saio pontual');
    atualizar.mockReturnValueOnce(throwError(() => erro));

    await clicar(harness, botaoDeEnvio(raiz));
    return { harness, raiz };
  }

  // Falha de rede (authInterceptor) e recusa do banco (oferta excluída ou horário passado
  // com a tela aberta, "Abandono no meio") mostram a mesma mensagem.
  describe.each([
    ['FalhaDeRedeError', () => new FalhaDeRedeError()],
    ['OfertaNaoAlteradaError', () => new OfertaNaoAlteradaError()],
  ])('com %s', (_nome, criarErro) => {
    it('mostra a mensagem de falha como alerta, fica na edição e não vai ao ErrorHandler', async () => {
      const { raiz } = await salvarComFalha(criarErro());

      expect(atualizar).toHaveBeenCalledTimes(1);
      expect(alertaDeFalha(raiz)).toBeTruthy();
      expect(TestBed.inject(Router).url).toBe('/ofertas/7/editar');
      expect(handleError).not.toHaveBeenCalled();
    });

    it('o que foi digitado continua nos campos', async () => {
      const { raiz } = await salvarComFalha(criarErro());

      expect(campoPorRotulo<HTMLInputElement>(raiz, 'Horário').value).toBe(HORARIO_DIGITADO);
      expect(campoPorRotulo<HTMLInputElement>(raiz, 'Vagas').value).toBe('2');
      expect(campoPorRotulo<HTMLTextAreaElement>(raiz, 'Observações').value).toBe('Saio pontual');
    });

    it('o botão de envio passa a se chamar "Tentar novamente" e fica ligado', async () => {
      const { raiz } = await salvarComFalha(criarErro());

      const botao = botaoDeEnvio(raiz);
      expect(botao.textContent?.trim()).toBe('Tentar novamente');
      expect(botao.disabled).toBe(false);
    });
  });

  it('"Tentar novamente" reenvia os mesmos valores sem redigitar e, com sucesso, leva a /ofertas/<id>?atualizada=1', async () => {
    const { harness, raiz } = await salvarComFalha(new FalhaDeRedeError());
    const primeiroEnvio: unknown = atualizar.mock.calls[0];

    await clicar(harness, botaoDeEnvio(raiz));

    expect(atualizar).toHaveBeenCalledTimes(2);
    expect(atualizar.mock.calls[1]).toStrictEqual(primeiroEnvio);
    expect(TestBed.inject(Router).url).toBe('/ofertas/7?atualizada=1');
  });

  it('ao reenviar, a mensagem de falha some enquanto o servidor não responde', async () => {
    const { harness, raiz } = await salvarComFalha(new FalhaDeRedeError());
    atualizar.mockReturnValueOnce(new Subject<RideOffer>());

    await clicar(harness, botaoDeEnvio(raiz));

    expect(alertaDeFalha(raiz)).toBeUndefined();
  });

  it('erro que não é de rede nem recusa (ex.: 500) não mostra a mensagem de falha e é repassado ao ErrorHandler', async () => {
    const erroDoServidor = new HttpErrorResponse({ status: 500 });
    const { raiz } = await salvarComFalha(erroDoServidor);

    expect(alertaDeFalha(raiz)).toBeUndefined();
    expect(handleError).toHaveBeenCalledWith(erroDoServidor);
    expect(TestBed.inject(Router).url).toBe('/ofertas/7/editar');
  });
});

describe('RideOfferEdit: envio em andamento (CA11)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(AGORA);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // O Enter num campo dispara o submit do formulário sem passar pelo clique no botão.
  function enviarPeloFormulario(harness: RouterTestingHarness, raiz: HTMLElement): void {
    raiz.querySelector('form')!.dispatchEvent(new Event('submit'));
    harness.detectChanges();
  }

  // Toca em "Salvar" com o servidor ainda sem responder.
  async function salvarComEnvioPendente(): Promise<{
    harness: RouterTestingHarness;
    raiz: HTMLElement;
    resposta: Subject<RideOffer>;
  }> {
    const { harness, raiz } = await abrirEdicao();
    const resposta = new Subject<RideOffer>();
    atualizar.mockReturnValueOnce(resposta);

    botaoDeEnvio(raiz).click();
    harness.detectChanges();
    return { harness, raiz, resposta };
  }

  it('com o envio pendente, o botão fica desligado com o texto "Salvando…"', async () => {
    const { raiz } = await salvarComEnvioPendente();

    const botao = botaoDeEnvio(raiz);
    expect(botao.disabled).toBe(true);
    expect(botao.textContent?.trim()).toBe('Salvando…');
    expect(atualizar).toHaveBeenCalledTimes(1);
  });

  it('com o envio pendente, um segundo toque ou um Enter não chamam o service de novo', async () => {
    const { harness, raiz } = await salvarComEnvioPendente();

    botaoDeEnvio(raiz).click();
    harness.detectChanges();
    enviarPeloFormulario(harness, raiz);

    expect(atualizar).toHaveBeenCalledTimes(1);
  });

  it('reenviando depois de uma falha, "Salvando…" aparece no lugar de "Tentar novamente"', async () => {
    const { harness, raiz, resposta } = await salvarComEnvioPendente();
    resposta.error(new FalhaDeRedeError());
    harness.detectChanges();
    atualizar.mockReturnValueOnce(new Subject<RideOffer>());

    botaoDeEnvio(raiz).click();
    harness.detectChanges();

    const botao = botaoDeEnvio(raiz);
    expect(botao.disabled).toBe(true);
    expect(botao.textContent?.trim()).toBe('Salvando…');
  });

  it('depois do sucesso, enquanto a tela ainda não saiu, um novo envio não chama o service de novo', async () => {
    const { harness, raiz, resposta } = await salvarComEnvioPendente();

    resposta.next({ ...OFERTA });
    resposta.complete();
    enviarPeloFormulario(harness, raiz);

    expect(atualizar).toHaveBeenCalledTimes(1);
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/ofertas/7?atualizada=1');
  });

  it('depois de um erro que não é de rede, o botão volta a ligar, como "Salvar"', async () => {
    const { harness, raiz, resposta } = await salvarComEnvioPendente();

    resposta.error(new HttpErrorResponse({ status: 500 }));
    harness.detectChanges();

    const botao = botaoDeEnvio(raiz);
    expect(botao.disabled).toBe(false);
    expect(botao.textContent?.trim()).toBe('Salvar');
  });
});

describe('RideOfferEdit: desistir de uma edição alterada (CA4)', () => {
  const PERGUNTA = 'Descartar as alterações? O que você mudou será perdido.';

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(AGORA);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function responder(confirmou: boolean): ReturnType<typeof vi.spyOn> {
    return vi.spyOn(window, 'confirm').mockReturnValue(confirmou);
  }

  function botaoCancelar(raiz: HTMLElement): HTMLButtonElement {
    const botao = Array.from(raiz.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Cancelar',
    );
    expect(botao, 'botão "Cancelar"').toBeTruthy();
    return botao!;
  }

  async function cancelar(harness: RouterTestingHarness, raiz: HTMLElement): Promise<void> {
    botaoCancelar(raiz).click();
    harness.detectChanges();
    await harness.fixture.whenStable();
  }

  // O que um link (routerLink) faz ao ser tocado: pede ao Router a navegação para outro endereço.
  async function sairPorLink(harness: RouterTestingHarness): Promise<void> {
    await TestBed.inject(Router).navigateByUrl('/inicio');
    harness.detectChanges();
  }

  function alterarVagas(harness: RouterTestingHarness, raiz: HTMLElement): void {
    digitar(harness, campoPorRotulo<HTMLInputElement>(raiz, 'Vagas'), '2');
  }

  it('"Cancelar" é um botão comum, que não envia o formulário', async () => {
    const { raiz } = await abrirEdicao();

    expect(botaoCancelar(raiz).type).toBe('button');
  });

  it('sem alteração, "Cancelar" leva aos detalhes da oferta sem perguntar', async () => {
    const confirmar = responder(false);
    const { harness, raiz } = await abrirEdicao();

    await cancelar(harness, raiz);

    expect(confirmar).not.toHaveBeenCalled();
    expect(atualizar).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/ofertas/7');
  });

  it('com algo alterado, "Cancelar" pergunta uma vez; confirmando, nada é salvo e vai para os detalhes', async () => {
    const confirmar = responder(true);
    const { harness, raiz } = await abrirEdicao();
    alterarVagas(harness, raiz);

    await cancelar(harness, raiz);

    expect(confirmar).toHaveBeenCalledTimes(1);
    expect(confirmar).toHaveBeenCalledWith(PERGUNTA);
    expect(atualizar).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/ofertas/7');
  });

  it('com algo alterado, "Cancelar" recusado mantém a edição com o que foi digitado', async () => {
    const confirmar = responder(false);
    const { harness, raiz } = await abrirEdicao();
    alterarVagas(harness, raiz);

    await cancelar(harness, raiz);

    expect(confirmar).toHaveBeenCalledWith(PERGUNTA);
    expect(atualizar).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/ofertas/7/editar');
    expect(campoPorRotulo<HTMLInputElement>(raiz, 'Vagas').value).toBe('2');
  });

  it('com algo alterado, sair por um link pergunta; confirmando, nada é salvo e a tela sai', async () => {
    const confirmar = responder(true);
    const { harness, raiz } = await abrirEdicao();
    alterarVagas(harness, raiz);

    await sairPorLink(harness);

    expect(confirmar).toHaveBeenCalledTimes(1);
    expect(confirmar).toHaveBeenCalledWith(PERGUNTA);
    expect(atualizar).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/inicio');
  });

  it('com algo alterado, sair por um link e recusar mantém a edição com o que foi digitado', async () => {
    const confirmar = responder(false);
    const { harness, raiz } = await abrirEdicao();
    alterarVagas(harness, raiz);

    await sairPorLink(harness);

    expect(confirmar).toHaveBeenCalledWith(PERGUNTA);
    expect(TestBed.inject(Router).url).toBe('/ofertas/7/editar');
    expect(campoPorRotulo<HTMLInputElement>(raiz, 'Vagas').value).toBe('2');
  });

  it('sem alteração (só passando pelos campos), sair por um link não pergunta', async () => {
    const confirmar = responder(false);
    const { harness, raiz } = await abrirEdicao();
    sair(harness, campoPorRotulo(raiz, 'Vagas'));
    sair(harness, campoPorRotulo(raiz, 'Horário'));

    await sairPorLink(harness);

    expect(confirmar).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/inicio');
  });

  it('depois de salvar uma alteração, a ida para os detalhes não pergunta', async () => {
    const confirmar = responder(false);
    const { harness, raiz } = await abrirEdicao();
    alterarVagas(harness, raiz);

    botaoSalvar(raiz).click();
    await harness.fixture.whenStable();

    expect(confirmar).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/ofertas/7?atualizada=1');
  });

  it('depois de uma falha ao salvar, com algo alterado, sair por um link ainda pergunta', async () => {
    const confirmar = responder(false);
    const { harness, raiz } = await abrirEdicao();
    alterarVagas(harness, raiz);
    atualizar.mockReturnValueOnce(throwError(() => new FalhaDeRedeError()));
    await clicar(harness, botaoDeEnvio(raiz));

    await sairPorLink(harness);

    expect(confirmar).toHaveBeenCalledWith(PERGUNTA);
    expect(TestBed.inject(Router).url).toBe('/ofertas/7/editar');
  });

  it('com o envio pendente, Cancelar fica desligado', async () => {
    const { harness, raiz } = await abrirEdicao();
    atualizar.mockReturnValueOnce(new Subject<RideOffer>());

    botaoDeEnvio(raiz).click();
    harness.detectChanges();

    expect(botaoCancelar(raiz).disabled).toBe(true);
  });
});
