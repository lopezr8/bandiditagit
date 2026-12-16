import { BadRequestException, ValidationPipe } from '@nestjs/common';

// Un solo 400 con `message` de texto: el primer error. Lo usa main.ts y lo prueba su spec.
export const crearValidationPipe = () =>
  new ValidationPipe({
    whitelist: true,
    transform: true,
    stopAtFirstError: true,
    exceptionFactory: (errores) => new BadRequestException(Object.values(errores[0].constraints ?? {})[0]),
  });
