import { Module } from '@nestjs/common';
import { BandidasController } from './bandidas.controller';
import { BandidasService } from './bandidas.service';

@Module({ controllers: [BandidasController], providers: [BandidasService] })
export class BandidasModule {}
