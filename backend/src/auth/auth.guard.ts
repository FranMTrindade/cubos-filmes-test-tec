import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Request } from 'express';
import { JwtPayload } from './interface/auth-repose.interface';


@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers.authorization;

    if (!authHeader) throw new UnauthorizedException('Token não fornecido');
    if (!authHeader.startsWith('Bearer '))
      throw new UnauthorizedException('Formato do token inválido');

    const token = authHeader.slice(7);
    const payload = this.authService.validateToken(token) as JwtPayload | null;

    if (!payload) throw new UnauthorizedException('Token inválido ou expirado');

    (request as any).user = payload; 
    return true;
  }
}
