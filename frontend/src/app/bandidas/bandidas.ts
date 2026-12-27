import { Component, inject, signal } from '@angular/core';
import { Bandida, BandidasService } from './bandidas.service';

@Component({
  selector: 'app-bandidas',
  templateUrl: './bandidas.html',
  styleUrl: './bandidas.css',
})
export class Bandidas {
  private readonly bandidas = inject(BandidasService);
  protected readonly lista = signal<Bandida[]>([]);
  protected readonly guardando = signal(false);

  constructor() {
    this.cargar();
  }

  protected cargar() {
    this.bandidas.listar().subscribe({
      next: (lista) => this.lista.set(lista),
      error: () => this.lista.set([]),
    });
  }

  protected crear(evento: Event, apodo: HTMLInputElement, habilidad: HTMLInputElement) {
    evento.preventDefault();
    this.guardando.set(true);
    this.bandidas.crear(apodo.value, habilidad.value).subscribe({
      next: () => {
        apodo.value = '';
        habilidad.value = '';
        this.guardando.set(false);
        this.cargar();
      },
      error: () => this.guardando.set(false),
    });
  }
}
