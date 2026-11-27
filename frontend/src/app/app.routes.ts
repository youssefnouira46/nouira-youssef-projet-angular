import { Routes } from '@angular/router';

/** Toutes les pages sont chargées à la demande (lazy loading). */
export const routes: Routes = [
  { path: '', title: 'Green Bowl – Bar à salades', loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent) },
  { path: 'menu', title: 'Menu – Green Bowl', loadComponent: () => import('./features/menu/menu.component').then((m) => m.MenuComponent) },
  { path: 'menu/:id', title: 'Détail – Green Bowl', loadComponent: () => import('./features/menu/salad-detail.component').then((m) => m.SaladDetailComponent) },
  { path: 'panier', title: 'Panier – Green Bowl', loadComponent: () => import('./features/cart/checkout.component').then((m) => m.CheckoutComponent) },
  { path: 'commande/confirmation', title: 'Commande confirmée – Green Bowl', loadComponent: () => import('./features/cart/confirmation.component').then((m) => m.ConfirmationComponent) },
  { path: 'admin', loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES) },
  { path: '**', redirectTo: '' },
];
