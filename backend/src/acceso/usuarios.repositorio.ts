import { Injectable } from '@nestjs/common';
import { createPool, Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';

export interface Usuario {
  id: number;
  correo: string;
  contrasena_hash: string;
}

// La tabla la crea backend/sql/001-usuarios.sql (la corres tú); aquí no se toca el esquema.
@Injectable()
export class UsuariosRepositorio {
  private pool?: Pool;

  // Pool perezoso: main.ts carga el .env antes de crear la app, pero así no dependemos del orden.
  private db(): Pool {
    return (this.pool ??= createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      allowPublicKeyRetrieval: true, // solo local, sin TLS
    }));
  }

  async buscarPorCorreo(correo: string): Promise<Usuario | null> {
    const [filas] = await this.db().query<RowDataPacket[]>(
      'SELECT id, correo, contrasena_hash FROM usuarios WHERE correo = ?',
      [correo],
    );
    return (filas[0] as Usuario) ?? null;
  }

  // Deja subir el error ER_DUP_ENTRY de MySQL: el servicio lo traduce a 409.
  async crear(correo: string, contrasenaHash: string): Promise<number> {
    const [res] = await this.db().query<ResultSetHeader>(
      'INSERT INTO usuarios (correo, contrasena_hash) VALUES (?, ?)',
      [correo, contrasenaHash],
    );
    return res.insertId;
  }
}
