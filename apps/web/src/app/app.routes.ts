import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { confirmarDescarteGuard } from './core/guards/confirmar-descarte.guard';
import { Shell } from './shared/components/shell/shell';

export const routes: Routes = [
  // A casca é a rota pai (ID18): toda tela abre dentro do <main> dela, com o Header e o Footer.
  {
    path: '',
    component: Shell,
    children: [
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      {
        path: 'entrar',
        loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
      },
      {
        path: 'auth/callback',
        loadComponent: () =>
          import('./features/auth/auth-callback/auth-callback').then((m) => m.AuthCallback),
      },
      {
        path: 'inicio',
        loadComponent: () => import('./features/inicio/inicio').then((m) => m.Inicio),
        canActivate: [authGuard],
      },
      {
        path: 'ofertas/nova',
        loadComponent: () =>
          import('./features/driver/ride-offer-form/ride-offer-form').then((m) => m.RideOfferForm),
        canActivate: [authGuard],
        canDeactivate: [confirmarDescarteGuard],
      },
      // Depois de ofertas/nova: senão "nova" seria lida como o :id de uma oferta.
      {
        path: 'ofertas/:id',
        loadComponent: () =>
          import('./features/driver/ride-offer-detail/ride-offer-detail').then(
            (m) => m.RideOfferDetail,
          ),
      },
    ],
  },
];
