import { Component, inject, signal } from '@angular/core';
import { Sesion } from '../acceso/sesion';

@Component({ selector: 'app-cuenta', templateUrl: './cuenta.html' })
export class Cuenta {
  protected readonly sesion = inject(Sesion);
  protected readonly correo = signal('');

  constructor() {
    // 401 (token vencido o inválido) → de vuelta a /entrar
    this.sesion.yo().subscribe({
      next: (y) => this.correo.set(y.correo),
      error: (e) => { if (e.status === 401) this.sesion.cerrar(); },
    });
  }
}
