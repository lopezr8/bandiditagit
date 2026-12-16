import { Module } from '@nestjs/common';
import { AccesoModule } from './acceso/acceso.module';
import { SaludController } from './salud.controller';

@Module({ imports: [AccesoModule], controllers: [SaludController] })
export class AppModule {}
