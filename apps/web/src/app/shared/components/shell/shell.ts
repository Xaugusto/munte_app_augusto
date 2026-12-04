import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { OnlineStatusService } from '../../../core/services/online-status.service';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';

// Rota pai das telas (ID18): o cabeçalho e o rodapé ficam em volta da tela da rota filha.
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Header, Footer],
  templateUrl: './shell.html',
  host: { class: 'flex min-h-screen flex-col bg-background text-texto' },
})
export class Shell {
  protected readonly onlineStatus = inject(OnlineStatusService);
}
