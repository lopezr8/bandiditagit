import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface Bandida {
  id: number;
  apodo: string;
  habilidad: string;
}

@Injectable({ providedIn: 'root' })
export class BandidasService {
  private readonly http = inject(HttpClient);

  crear(apodo: string, habilidad: string) {
    return this.http.post<Bandida>('/api/bandidas', { apodo, habilidad });
  }

  listar() {
    return this.http.get<Bandida[]>('/api/bandidas');
  }
}
