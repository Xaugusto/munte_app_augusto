import { Injectable } from '@angular/core';
import { FiltroBusca } from '../models/ride-offer';

const CHAVE_DO_FILTRO = 'munte.filtroBusca';

// O último filtro da busca fica só neste navegador, e não na conta do aluno (CA7).
@Injectable({ providedIn: 'root' })
export class FiltroBuscaService {
  ler(): FiltroBusca | null {
    const gravado = localStorage.getItem(CHAVE_DO_FILTRO);
    if (!gravado) {
      return null;
    }
    try {
      const filtro: unknown = JSON.parse(gravado);
      return this.ehFiltro(filtro) ? filtro : null;
    } catch {
      // Valor quebrado na chave: a busca abre como se nada tivesse sido lembrado.
      return null;
    }
  }

  lembrar(filtro: FiltroBusca): void {
    localStorage.setItem(CHAVE_DO_FILTRO, JSON.stringify(filtro));
  }

  esquecer(): void {
    localStorage.removeItem(CHAVE_DO_FILTRO);
  }

  // A chave pode ter sido editada à mão ou gravada por outra versão do app.
  private ehFiltro(valor: unknown): valor is FiltroBusca {
    if (typeof valor !== 'object' || valor === null) {
      return false;
    }
    const { direction, neighborhoodId } = valor as Record<string, unknown>;
    return (
      (direction === 'outbound' || direction === 'return') && typeof neighborhoodId === 'string'
    );
  }
}
