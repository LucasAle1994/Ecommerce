import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly config: ConfigService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: unknown }>();
    const token = request.cookies?.['access_token'] as string | undefined;
    if (!token) throw new UnauthorizedException('Sesión no válida');
    try {
      const payload = await this.jwt.verifyAsync<{sub:string;tenantId:string;role:string;type:string}>(token, { secret: this.config.getOrThrow<string>('AUTH_ACCESS_TOKEN_SECRET') });
      if (payload.type !== 'access' || !payload.sub || !payload.tenantId) throw new Error('Invalid token');
      request.user = { userId: payload.sub, tenantId: payload.tenantId, role: payload.role };
      return true;
    } catch { throw new UnauthorizedException('Sesión expirada o no válida'); }
  }
}
