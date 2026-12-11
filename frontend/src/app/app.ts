import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface Salud { api: string; mysql: string; hora: string }

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly salud = signal<Salud | null>(null);
  protected readonly fallo = signal(false);

  constructor() {
    inject(HttpClient).get<Salud>('/api/salud').subscribe({
      next: (s) => this.salud.set(s),
      error: () => this.fallo.set(true),
    });
  }
}
