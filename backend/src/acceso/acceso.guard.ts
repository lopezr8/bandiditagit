import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AccesoService } from './acceso.service';

@Injectable()
export class AccesoGuard implements CanActivate {
  constructor(private readonly acceso: AccesoService) {}

  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const [tipo, token] = String(req.headers.authorization ?? '').split(' ');
    if (tipo !== 'Bearer' || !token) throw this.sinSesion();
    try {
      req.usuario = this.acceso.verificar(token);
    } catch {
      throw this.sinSesion();
    }
    return true;
  }

  private sinSesion() {
    return new UnauthorizedException('Inicia sesión para continuar');
  }
}
