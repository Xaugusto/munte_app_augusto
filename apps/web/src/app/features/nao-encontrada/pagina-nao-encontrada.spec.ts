import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';

const TITULO = 'Página não encontrada';
const FRASE = 'O endereço que você abriu não existe ou foi removido.';
const LINK_DE_VOLTA = 'Voltar para o Início';

describe('PaginaNaoEncontrada (página não encontrada)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  async function abrir(url: string): Promise<HTMLElement> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    harness.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  }

  function filhosDe(elemento: Element): string[] {
    return Array.from(elemento.children).map((filho) => filho.tagName.toLowerCase());
  }

  for (const url of ['/qualquer-coisa', '/pagina-nao-encontrada']) {
    it(`CA9: em ${url}, mostra o título, a frase e o link de volta para /inicio, dentro da casca`, async () => {
      const casca = await abrir(url);

      expect(filhosDe(casca)).toEqual(['app-header', 'main', 'app-footer']);

      const pagina = casca.querySelector('main app-pagina-nao-encontrada');
      expect(pagina).not.toBeNull();
      expect(pagina?.querySelector('h1')?.textContent?.trim()).toBe(TITULO);
      expect(pagina?.textContent).toContain(FRASE);

      const link = Array.from(pagina?.querySelectorAll<HTMLAnchorElement>('a') ?? []).find(
        (a) => a.textContent?.trim() === LINK_DE_VOLTA,
      );
      expect(link?.getAttribute('href')).toBe('/inicio');
    });
  }
});
