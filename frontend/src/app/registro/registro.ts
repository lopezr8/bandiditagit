import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Sesion } from '../acceso/sesion';

@Component({ selector: 'app-registro', imports: [FormsModule, RouterLink], templateUrl: './registro.html' })
export class Registro {
  private readonly sesion = inject(Sesion);
  private readonly router = inject(Router);
  protected correo = '';
  protected contrasena = '';
  protected readonly error = signal('');
  protected readonly enviando = signal(false);

  protected enviar() {
    this.error.set('');
    this.enviando.set(true);
    this.sesion.registro({ correo: this.correo, contrasena: this.contrasena }).subscribe({
      next: (r) => { this.sesion.guardar(r.token); this.router.navigateByUrl('/cuenta'); },
      error: (e) => { this.error.set(this.sesion.mensaje(e)); this.enviando.set(false); },
    });
  }
}
