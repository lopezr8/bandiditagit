import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { compare, hash } from 'bcryptjs';
import { sign, verify } from 'jsonwebtoken';
import { EntrarDto, RegistroDto } from './acceso.dto';
import { UsuariosRepositorio } from './usuarios.repositorio';

export interface Sesion {
  id: number;
  correo: string;
}

@Injectable()
export class AccesoService {
  private readonly secreto: string;

  constructor(private readonly usuarios: UsuariosRepositorio) {
    // Sin secreto por defecto: si falta, el backend no arranca.
    const secreto = process.env.JWT_SECRET;
    if (!secreto) throw new Error('Falta JWT_SECRET en el .env del backend');
    this.secreto = secreto;
  }

  async registrar({ correo, contrasena }: RegistroDto) {
    if (await this.usuarios.buscarPorCorreo(correo)) throw this.correoRepetido();

    const contrasenaHash = await hash(contrasena, 10);
    let id: number;
    try {
      id = await this.usuarios.crear(correo, contrasenaHash);
    } catch (e) {
      // Doble clic: la segunda petición choca con el UNIQUE de MySQL.
      if ((e as { code?: string })?.code === 'ER_DUP_ENTRY') throw this.correoRepetido();
      throw e;
    }
    return { token: this.firmar(id, correo), correo };
  }

  async entrar({ correo, contrasena }: EntrarDto) {
    const usuario = await this.usuarios.buscarPorCorreo(correo);
    // Mismo 401 y mismo mensaje exista o no el correo.
    if (!usuario || !(await compare(contrasena, usuario.contrasena_hash))) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }
    return { token: this.firmar(usuario.id, usuario.correo), correo: usuario.correo };
  }

  // Lanza si el token es inválido o venció; el guard lo traduce a 401.
  verificar(token: string): Sesion {
    const p = verify(token, this.secreto, { algorithms: ['HS256'] }) as { sub: string; correo: string };
    return { id: Number(p.sub), correo: p.correo };
  }

  private firmar(id: number, correo: string): string {
    // jsonwebtoken exige que `sub` sea texto.
    return sign({ sub: String(id), correo }, this.secreto, { algorithm: 'HS256', expiresIn: '24h' });
  }

  private correoRepetido() {
    return new ConflictException('Ese correo ya está registrado');
  }
}
