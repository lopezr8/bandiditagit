import { Body, Controller, Get, HttpCode, Post, ValidationPipe } from '@nestjs/common';
import { BandidasService } from './bandidas.service';
import { NuevaBandidaDto } from './dto/nueva-bandida.dto';

@Controller('bandidas')
export class BandidasController {
  constructor(private readonly bandidas: BandidasService) {}

  @Post()
  @HttpCode(201)
  crear(@Body(new ValidationPipe()) datos: NuevaBandidaDto) {
    return this.bandidas.crear(datos);
  }

  @Get()
  listar() {
    return this.bandidas.listar();
  }
}
