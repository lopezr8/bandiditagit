import { IsString, MaxLength } from 'class-validator';

export class NuevaBandidaDto {
  @IsString()
  @MaxLength(40)
  apodo: string;

  @IsString()
  @MaxLength(80)
  habilidad: string;
}
