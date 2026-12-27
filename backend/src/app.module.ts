import { Module } from '@nestjs/common';
import { AccesoModule } from './acceso/acceso.module';
import { SaludController } from './salud.controller';
import { BandidasModule } from './bandidas/bandidas.module';

@Module({ imports: [BandidasModule, AccesoModule], controllers: [SaludController] })
export class AppModule {}
