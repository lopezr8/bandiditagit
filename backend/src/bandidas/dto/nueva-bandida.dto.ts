import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class NuevaBandidaDto {
  @IsString()
  @MaxLength(40)
  @IsNotEmpty({ message: 'Ponle un apodo a tu bandida' })
  apodo: string;

  @IsString()
  @MaxLength(80)
  habilidad: string;
}
