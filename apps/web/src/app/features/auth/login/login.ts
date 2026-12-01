import { Component, ErrorHandler, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AuthService,
  EmailNaoPermitidoError,
  FalhaDeRedeError,
  MuitosPedidosError,
} from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly errorHandler = inject(ErrorHandler);

  protected readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });

  protected readonly confirmacao = signal<string | null>(null);
  protected readonly emailNaoPermitido = signal(false);
  protected readonly falhaDeRede = signal(false);
  protected readonly muitosPedidos = signal(false);

  protected solicitarLink(): void {
    this.confirmacao.set(null);
    this.emailNaoPermitido.set(false);
    this.falhaDeRede.set(false);
    this.muitosPedidos.set(false);

    const email = this.form.controls.email.value;
    this.authService.solicitarLink(email).subscribe({
      next: () => this.confirmacao.set(email),
      error: (erro: unknown) => {
        if (erro instanceof EmailNaoPermitidoError) {
          this.emailNaoPermitido.set(true);
          return;
        }
        if (erro instanceof MuitosPedidosError) {
          this.muitosPedidos.set(true);
          return;
        }
        if (erro instanceof FalhaDeRedeError) {
          this.falhaDeRede.set(true);
          return;
        }
        this.errorHandler.handleError(erro);
      },
    });
  }
}
