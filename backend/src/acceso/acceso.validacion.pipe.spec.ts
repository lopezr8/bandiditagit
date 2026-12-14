import { BadRequestException } from '@nestjs/common';
import { crearValidationPipe } from '../validacion.pipe';
import { EntrarDto, RegistroDto } from './acceso.dto';

const pipe = crearValidationPipe();
const ok = 'unaclave8';
const pasar = (cuerpo: unknown, metatype: any = RegistroDto) => pipe.transform(cuerpo, { type: 'body', metatype });
const mensaje = async (cuerpo: unknown) => {
  const e = await pasar(cuerpo).then(
    () => null,
    (x) => x,
  );
  if (e) expect(e).toBeInstanceOf(BadRequestException);
  return e && (e.getResponse() as { message: unknown }).message;
};

describe('DTO de acceso con ValidationPipe', () => {
  it.each([
    [{}, 'Escribe tu correo'],
    [{ contrasena: ok }, 'Escribe tu correo'],
    [{ correo: '   ', contrasena: ok }, 'Escribe tu correo'],
    [{ correo: 5, contrasena: ok }, 'Escribe tu correo'],
    [{ correo: 'ana', contrasena: ok }, 'Escribe un correo válido'],
    [{ correo: 'ana@x', contrasena: ok }, 'Escribe un correo válido'],
    [{ correo: 'a na@x.com', contrasena: ok }, 'Escribe un correo válido'],
    [{ correo: 'a'.repeat(250) + '@x.com', contrasena: ok }, 'Escribe un correo válido'],
    [{ correo: 'ana@x.com' }, 'Escribe tu contraseña'],
    [{ correo: 'ana@x.com', contrasena: '' }, 'Escribe tu contraseña'],
    [{ correo: 'ana@x.com', contrasena: 12345678 }, 'Escribe tu contraseña'],
    [{ correo: 'ana@x.com', contrasena: '1234567' }, 'La contraseña debe tener al menos 8 caracteres'],
    [{ correo: 'ana@x.com', contrasena: 'a'.repeat(73) }, 'La contraseña no puede pasar de 72 caracteres'],
    [{ correo: '', contrasena: '' }, 'Escribe tu correo'], // correo y contraseña malos: avisa primero del correo
  ])('%j → %s (400 con message de texto)', async (cuerpo, esperado) => {
    expect(await mensaje(cuerpo)).toBe(esperado);
  });

  it('normaliza el correo y no toca la contraseña', async () => {
    const dto = await pasar({ correo: '  Ana@Ejemplo.com ', contrasena: '  ClaveCon Espacios ' });
    expect(dto).toBeInstanceOf(RegistroDto);
    expect(dto).toEqual({ correo: 'ana@ejemplo.com', contrasena: '  ClaveCon Espacios ' });
  });

  it('acepta contraseñas de exactamente 8 y 72 caracteres', async () => {
    for (const n of [8, 72]) await expect(pasar({ correo: 'ana@x.com', contrasena: 'a'.repeat(n) })).resolves.toBeDefined();
  });

  it('whitelist: descarta campos que no son del DTO', async () => {
    expect(await pasar({ correo: 'ana@x.com', contrasena: ok, rol: 'admin' })).toEqual({ correo: 'ana@x.com', contrasena: ok });
  });

  it('EntrarDto valida igual', async () => {
    expect(await pasar({ correo: 'ana' , contrasena: ok }, EntrarDto).catch((e) => e.message)).toBe('Escribe un correo válido');
  });
});
