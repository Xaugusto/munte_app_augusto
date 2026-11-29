import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

// A casca (Header, <main> e Footer) não fica aqui: ela é a rota pai das telas (Shell, ID18).
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
})
export class App {}
