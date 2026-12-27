import { Routes } from '@angular/router';
import { sesionGuard } from './acceso/sesion.guard';
import { Registro } from './registro/registro';
import { Entrar } from './entrar/entrar';
import { Cuenta } from './cuenta/cuenta';

export const routes: Routes = [
  { path: 'bandidas', loadComponent: () => import('./bandidas/bandidas').then((m) => m.Bandidas) },
  { path: 'registro', component: Registro },
  { path: 'entrar', component: Entrar },
  { path: 'cuenta', component: Cuenta, canActivate: [sesionGuard] },
  { path: '**', redirectTo: 'cuenta' },
];
