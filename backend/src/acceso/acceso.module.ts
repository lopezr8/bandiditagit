import { Module } from '@nestjs/common';
import { AccesoController } from './acceso.controller';
import { AccesoService } from './acceso.service';
import { UsuariosRepositorio } from './usuarios.repositorio';

@Module({
  controllers: [AccesoController],
  providers: [AccesoService, UsuariosRepositorio],
})
export class AccesoModule {}
