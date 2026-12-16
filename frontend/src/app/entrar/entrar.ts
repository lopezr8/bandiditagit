import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Sesion } from '../acceso/sesion';

@Component({ selector: 'app-entrar', imports: [FormsModule, RouterLink], templateUrl: './entrar.html' })
export class Entrar {
  private readonly sesion = inject(Sesion);
  private readonly router = inject(Router);
  protected correo = '';
  protected contrasena = '';
  protected readonly error = signal('');
  protected readonly enviando = signal(false);

  protected enviar() {
    this.error.set('');
    this.enviando.set(true);
    this.sesion.entrar({ correo: this.correo, contrasena: this.contrasena }).subscribe({
      next: (r) => { this.sesion.guardar(r.token); this.router.navigateByUrl('/cuenta'); },
      error: (e) => { this.error.set(this.sesion.mensaje(e)); this.enviando.set(false); },
    });
  }
}
