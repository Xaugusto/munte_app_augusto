import { Component, ErrorHandler, inject, signal } from '@angular/core';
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
