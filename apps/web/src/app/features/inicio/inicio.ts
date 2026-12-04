import { Component, ErrorHandler, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, FalhaAoSairError } from '../../core/services/auth.service';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.html',
})
export class Inicio {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly errorHandler = inject(ErrorHandler);

  // ?excluida da URL, via withComponentInputBinding(): a oferta acabou de ser excluída nos detalhes.
  readonly excluida = input<string>();

  protected readonly sessao = this.authService.sessao;
  protected readonly falhaAoSair = signal(false);

  protected sair(): void {
    this.falhaAoSair.set(false);
    this.authService.sair().subscribe({
      next: () => {
        void this.router.navigateByUrl('/entrar');
      },
      error: (erro: unknown) => {
        if (erro instanceof FalhaAoSairError) {
          this.falhaAoSair.set(true);
          return;
        }
        this.errorHandler.handleError(erro);
      },
    });
  }
}
