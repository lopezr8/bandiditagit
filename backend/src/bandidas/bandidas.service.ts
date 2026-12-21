import { Injectable } from '@nestjs/common';
import { Pool, ResultSetHeader, RowDataPacket, createPool } from 'mysql2/promise';
import { NuevaBandidaDto } from './dto/nueva-bandida.dto';

@Injectable()
export class BandidasService {
  private pool?: Pool;

  /* La misma bodega de salud.controller.ts, con las variables del .env. La tabla se crea sola la primera vez. */
  private async bodega(): Promise<Pool> {
    if (this.pool) return this.pool;
    const pool = createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });
    await pool.query(`CREATE TABLE IF NOT EXISTS bandidas (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      apodo VARCHAR(40) NOT NULL,
      habilidad VARCHAR(80) NOT NULL DEFAULT '',
      creada_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);
    this.pool = pool;
    return pool;
  }

  async crear(datos: NuevaBandidaDto) {
    const bodega = await this.bodega();
    const [r] = await bodega.query<ResultSetHeader>('INSERT INTO bandidas (apodo, habilidad) VALUES (?, ?)', [datos.apodo, datos.habilidad]);
    return { id: r.insertId, ...datos, mensaje: 'Bandida guardada' };
  }

  async listar() {
    const bodega = await this.bodega();
    const [filas] = await bodega.query<RowDataPacket[]>('SELECT id, apodo, habilidad FROM bandidas ORDER BY id DESC');
    return filas;
  }
}
