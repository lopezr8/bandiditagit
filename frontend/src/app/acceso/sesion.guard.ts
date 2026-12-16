import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { Sesion } from './sesion';

export const sesionGuard: CanActivateFn = () =>
  inject(Sesion).token() ? true : inject(Router).createUrlTree(['/entrar']);
