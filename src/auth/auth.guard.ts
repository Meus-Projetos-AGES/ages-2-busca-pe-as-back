import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { constants } from 'src/constants';
import { Request } from 'express';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from './public.decorator';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Verifica se a rota é pública
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    // Recupera as roles definidas pelo decorator Auth
    const roles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    console.log('roles', roles); // Diagnóstico: Verifica as roles extraídas do decorator

    // Se não há token ou as roles não estão definidas, lança UnauthorizedException
    if (!token || roles?.length === 0) {
      throw new UnauthorizedException();
    }

    let payload;
    try {
      // Verifica o token JWT
      payload = await this.jwtService.verifyAsync(token, {
        secret: constants.jwtSecretKey,
      });
      // Atribui o payload do token ao request (útil para acessos posteriores)
      request['user'] = payload;
    } catch {
      throw new UnauthorizedException();
    }

    console.log(payload); // Diagnóstico: Verifica o payload do token JWT
    console.log(roles); // Diagnóstico: Verifica as roles permitidas

    // Verifica se a role do usuário está entre as permitidas
    if (!roles?.find((role) => role === payload.role)) {
      throw new UnauthorizedException();
    }

    return true;
  }

  // Método para extrair o token do header Authorization
  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
