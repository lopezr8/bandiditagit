import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

const SIN_CORREO = 'Escribe tu correo';
const CORREO_MAL = 'Escribe un correo válido';
const SIN_CLAVE = 'Escribe tu contraseña';

// Correo sin espacios en los bordes y en minúscula; la contraseña no se toca.
const limpiar = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value);

// El orden de los decoradores es el orden de los mensajes: se ejecutan de abajo hacia arriba
// y el pipe se queda con el primero que falla (stopAtFirstError).
export class RegistroDto {
  @Transform(limpiar)
  @MaxLength(255, { message: CORREO_MAL }) // VARCHAR(255) de la columna
  @IsEmail({}, { message: CORREO_MAL })
  @IsNotEmpty({ message: SIN_CORREO })
  @IsString({ message: SIN_CORREO })
  correo: string;

  @MaxLength(72, { message: 'La contraseña no puede pasar de 72 caracteres' }) // límite real de bcrypt
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @IsNotEmpty({ message: SIN_CLAVE })
  @IsString({ message: SIN_CLAVE })
  contrasena: string;
}

// Entrar pide lo mismo que registrarse.
export class EntrarDto extends RegistroDto {}
