import { Component, ErrorHandler, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  AuthService,
  FalhaAoConcluirAcessoError,
  LinkInvalidoError,
} from '../../../core/services/auth.service';

type EstadoDoCallback = 'confirmando' | 'link-invalido' | 'falha-de-comunicacao';

@Component({
  selector: 'app-auth-callback',
  imports: [RouterLink],
  templateUrl: './auth-callback.html',
})
export class AuthCallback implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly errorHandler = inject(ErrorHandler);

  protected readonly estado = signal<EstadoDoCallback>('confirmando');

  ngOnInit(): void {
    this.concluirAcesso();
  }

  protected concluirAcesso(): void {
    this.estado.set('confirmando');
    this.authService.confirmarAcesso().subscribe({
      next: () => {
        void this.router.navigateByUrl('/inicio');
      },
      error: (erro: unknown) => {
        if (erro instanceof LinkInvalidoError) {
          this.estado.set('link-invalido');
          return;
        }
        if (erro instanceof FalhaAoConcluirAcessoError) {
          this.estado.set('falha-de-comunicacao');
          return;
        }
        this.errorHandler.handleError(erro);
      },
    });
  }
}
