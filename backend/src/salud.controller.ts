import { Controller, Get } from '@nestjs/common';
import { createConnection } from 'mysql2/promise';

@Controller('salud')
export class SaludController {
  @Get()
  async salud() {
    let mysql = 'ok';
    try {
      const c = await createConnection({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        connectTimeout: 3000,
      });
      await c.query('SELECT 1');
      await c.end();
    } catch {
      mysql = 'error';
    }
    return { api: 'ok', mysql, hora: new Date().toISOString() };
  }
}
