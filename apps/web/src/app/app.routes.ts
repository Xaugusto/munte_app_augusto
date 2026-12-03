import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { confirmarDescarteGuard } from './core/guards/confirmar-descarte.guard';
import { rideOfferResolver } from './core/resolvers/ride-offer.resolver';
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
      {
        path: 'caronas',
        loadComponent: () =>
          import('./features/passenger/ride-search/ride-search').then((m) => m.RideSearch),
        canActivate: [authGuard],
      },
      // Antes de ofertas/:id, como a edição é o caminho mais específico da mesma oferta.
      {
        path: 'ofertas/:id/editar',
        loadComponent: () =>
          import('./features/driver/ride-offer-edit/ride-offer-edit').then((m) => m.RideOfferEdit),
        canActivate: [authGuard],
        // Com algo alterado, sair pergunta antes de descartar (CA4).
        canDeactivate: [confirmarDescarteGuard],
        // A oferta chega pronta ao input `oferta` da tela; a inexistente nem abre a edição (CA8).
        resolve: { oferta: rideOfferResolver },
      },
      // Depois de ofertas/nova: senão "nova" seria lida como o :id de uma oferta.
      {
        path: 'ofertas/:id',
        loadComponent: () =>
          import('./features/driver/ride-offer-detail/ride-offer-detail').then(
            (m) => m.RideOfferDetail,
          ),
        canActivate: [authGuard],
        // A oferta chega pronta ao input `oferta` da tela; a inexistente nem abre a tela (CA8).
        resolve: { oferta: rideOfferResolver },
      },
      // Sem authGuard: quem não entrou também pode abrir um endereço que não existe.
      {
        path: 'pagina-nao-encontrada',
        loadComponent: () =>
          import('./features/nao-encontrada/pagina-nao-encontrada').then(
            (m) => m.PaginaNaoEncontrada,
          ),
      },
      // A rota coringa fica por último: ela casa com qualquer endereço, então toda rota
      // declarada depois dela nunca seria alcançada.
      {
        path: '**',
        loadComponent: () =>
          import('./features/nao-encontrada/pagina-nao-encontrada').then(
            (m) => m.PaginaNaoEncontrada,
          ),
      },
    ],
  },
];
