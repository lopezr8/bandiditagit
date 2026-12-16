import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { EntrarDto, RegistroDto } from './acceso.dto';
import { AccesoGuard } from './acceso.guard';
import { AccesoService } from './acceso.service';

@Controller('acceso')
export class AccesoController {
  constructor(private readonly acceso: AccesoService) {}

  @Post('registro') // 201 por defecto en POST
  registro(@Body() cuerpo: RegistroDto) {
    return this.acceso.registrar(cuerpo);
  }

  @Post('entrar')
  @HttpCode(200)
  entrar(@Body() cuerpo: EntrarDto) {
    return this.acceso.entrar(cuerpo);
  }

  @Get('yo')
  @UseGuards(AccesoGuard)
  yo(@Req() req: { usuario: { id: number; correo: string } }) {
    const { id, correo } = req.usuario;
    return { id, correo };
  }
}
