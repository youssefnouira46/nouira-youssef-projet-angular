import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';

export const ADMIN_ROUTES: Routes = [
  { path: 'login', title: 'Connexion – Green Bowl', loadComponent: () => import('./login.component').then((m) => m.LoginComponent) },
  { path: 'salades', title: 'Salades – Admin', canActivate: [authGuard], loadComponent: () => import('./salads-admin.component').then((m) => m.SaladsAdminComponent) },
  { path: 'salades/nouveau', title: 'Nouvelle salade – Admin', canActivate: [authGuard], loadComponent: () => import('./salad-form.component').then((m) => m.SaladFormComponent) },
  { path: 'salades/:id/modifier', title: 'Modifier une salade – Admin', canActivate: [authGuard], loadComponent: () => import('./salad-form.component').then((m) => m.SaladFormComponent) },
  { path: 'commandes', title: 'Commandes – Admin', canActivate: [authGuard], loadComponent: () => import('./orders-admin.component').then((m) => m.OrdersAdminComponent) },
  { path: '', pathMatch: 'full', redirectTo: 'salades' },
];
