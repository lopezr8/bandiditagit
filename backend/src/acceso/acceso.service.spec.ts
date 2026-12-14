import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { decode } from 'jsonwebtoken';
import { AccesoService } from './acceso.service';
import { UsuariosRepositorio } from './usuarios.repositorio';

// Repositorio falso en memoria: simula también el UNIQUE de MySQL.
class RepoFalso {
  filas: { id: number; correo: string; contrasena_hash: string }[] = [];
  carrera = false; // true = buscarPorCorreo no ve al duplicado, pero crear sí choca (doble clic)
  async buscarPorCorreo(correo: string) {
    return this.carrera ? null : (this.filas.find((f) => f.correo === correo) ?? null);
  }
  async crear(correo: string, contrasena_hash: string) {
    if (this.filas.some((f) => f.correo === correo)) throw Object.assign(new Error('dup'), { code: 'ER_DUP_ENTRY' });
    const id = this.filas.length + 1;
    this.filas.push({ id, correo, contrasena_hash });
    return id;
  }
}

describe('AccesoService', () => {
  let repo: RepoFalso;
  let servicio: AccesoService;
  const cuenta = { correo: 'ana@ejemplo.com', contrasena: 'unaclave8' };

  beforeEach(() => {
    process.env.JWT_SECRET = 'secreto-de-prueba';
    repo = new RepoFalso();
    servicio = new AccesoService(repo as unknown as UsuariosRepositorio);
  });

  it('no arranca sin JWT_SECRET', () => {
    delete process.env.JWT_SECRET;
    expect(() => new AccesoService(repo as unknown as UsuariosRepositorio)).toThrow('JWT_SECRET');
  });

  describe('registrar', () => {
    it('crea la cuenta y devuelve token y correo', async () => {
      const r = await servicio.registrar(cuenta);
      expect(r.correo).toBe(cuenta.correo);
      expect(servicio.verificar(r.token)).toEqual({ id: 1, correo: cuenta.correo });
    });

    it('guarda un hash de bcrypt, nunca la contraseña en claro', async () => {
      await servicio.registrar(cuenta);
      expect(repo.filas[0].contrasena_hash).not.toBe(cuenta.contrasena);
      expect(repo.filas[0].contrasena_hash).toMatch(/^\$2[aby]\$10\$/);
    });

    it('el token dura 24 horas', async () => {
      const { token } = await servicio.registrar(cuenta);
      const p = decode(token) as { iat: number; exp: number };
      expect(p.exp - p.iat).toBe(24 * 60 * 60);
    });

    it('correo repetido da 409 y no crea otra cuenta', async () => {
      await servicio.registrar(cuenta);
      const intento = servicio.registrar({ ...cuenta });
      await expect(intento).rejects.toThrow(new ConflictException('Ese correo ya está registrado'));
      expect(repo.filas).toHaveLength(1);
    });

    it('ER_DUP_ENTRY de MySQL (doble clic) también da 409', async () => {
      await servicio.registrar(cuenta);
      repo.carrera = true;
      await expect(servicio.registrar(cuenta)).rejects.toBeInstanceOf(ConflictException);
      expect(repo.filas).toHaveLength(1);
    });
  });

  describe('entrar', () => {
    beforeEach(() => servicio.registrar(cuenta));

    it('con credenciales correctas devuelve token y correo', async () => {
      const r = await servicio.entrar(cuenta);
      expect(r.correo).toBe(cuenta.correo);
      expect(servicio.verificar(r.token).id).toBe(1);
    });

    it('contraseña incorrecta y correo inexistente dan el mismo 401 con el mismo mensaje', async () => {
      const mala = await servicio.entrar({ ...cuenta, contrasena: 'otraclave9' }).catch((e) => e);
      const sinCuenta = await servicio.entrar({ correo: 'nadie@ejemplo.com', contrasena: cuenta.contrasena }).catch((e) => e);
      for (const e of [mala, sinCuenta]) {
        expect(e).toBeInstanceOf(UnauthorizedException);
        expect(e.message).toBe('Correo o contraseña incorrectos');
      }
    });
  });

  describe('verificar', () => {
    it('rechaza un token mal firmado', async () => {
      const { token } = await servicio.registrar(cuenta);
      process.env.JWT_SECRET = 'otro-secreto';
      const otro = new AccesoService(repo as unknown as UsuariosRepositorio);
      expect(() => otro.verificar(token)).toThrow();
    });

    it('rechaza un texto que no es un token', () => {
      expect(() => servicio.verificar('basura')).toThrow();
    });
  });
});
