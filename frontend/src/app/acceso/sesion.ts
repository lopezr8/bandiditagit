import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

export interface Credenciales { correo: string; contrasena: string }
interface Respuesta { token: string; correo: string }

@Injectable({ providedIn: 'root' })
export class Sesion {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  token(): string | null {
    try { return localStorage.getItem('token'); } catch { return null; }
  }
  guardar(token: string) { localStorage.setItem('token', token); }
  cerrar() {
    try { localStorage.removeItem('token'); } catch { /* sin almacenamiento */ }
    this.router.navigateByUrl('/entrar');
  }

  registro(c: Credenciales) { return this.http.post<Respuesta>('/api/acceso/registro', c); }
  entrar(c: Credenciales) { return this.http.post<Respuesta>('/api/acceso/entrar', c); }
  yo() { return this.http.get<{ id: number; correo: string }>('/api/acceso/yo'); }

  /** Mensaje legible de un error HTTP de la API. */
  mensaje(e: { error?: { message?: unknown } }): string {
    const m = e.error?.message;
    return typeof m === 'string' ? m : 'No pudimos conectar. Intenta de nuevo.';
  }
}
