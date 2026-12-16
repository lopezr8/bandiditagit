import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Sesion } from './sesion';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const t = inject(Sesion).token();
  return next(t ? req.clone({ setHeaders: { Authorization: `Bearer ${t}` } }) : req);
};
