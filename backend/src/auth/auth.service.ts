import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { createHash, randomUUID } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { DataSource, IsNull, Repository } from 'typeorm';
import { Response } from 'express';
import { Tenant, User, RefreshToken } from '../database/entities';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Tenant) private readonly tenants: Repository<Tenant>,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(RefreshToken) private readonly refreshTokens: Repository<RefreshToken>,
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}
  private get production() { return this.config.get('NODE_ENV') === 'production'; }
  private cookieOptions(maxAge: number) {
    const domain = this.config.get<string>('AUTH_COOKIE_DOMAIN');
    return { httpOnly: true, secure: this.production, sameSite: 'lax' as const, path: '/', maxAge, ...(domain ? { domain } : {}) };
  }
  private hashToken(token: string) { return createHash('sha256').update(token).digest('hex'); }
  private ttlMs(value: string) {
    const match = /^(\d+)(s|m|h|d)$/.exec(value);
    if (!match) throw new Error('TTL inválido. Usá s, m, h o d.');
    const amount = Number(match[1]);
    return amount * ({ s: 1000, m: 60000, h: 3600000, d: 86400000 } as const)[match[2] as 's'|'m'|'h'|'d'];
  }
  private async issueSession(user: Pick<User, 'id'|'tenantId'|'role'>, response: Response) {
    const accessTtl = this.config.get<string>('AUTH_ACCESS_TOKEN_TTL', '15m')!;
    const refreshTtl = this.config.get<string>('AUTH_REFRESH_TOKEN_TTL', '7d')!;
    const accessMs = this.ttlMs(accessTtl), refreshMs = this.ttlMs(refreshTtl);
    const access = await this.jwt.signAsync({ tenantId: user.tenantId, role: user.role, type: 'access' }, { subject: user.id, secret: this.config.getOrThrow('AUTH_ACCESS_TOKEN_SECRET'), expiresIn: accessTtl as any });
    const refresh = await this.jwt.signAsync({ tenantId: user.tenantId, type: 'refresh', nonce: randomUUID() }, { subject: user.id, secret: this.config.getOrThrow('AUTH_REFRESH_TOKEN_SECRET'), expiresIn: refreshTtl as any });
    await this.refreshTokens.save(this.refreshTokens.create({ tenantId: user.tenantId, userId: user.id, tokenHash: this.hashToken(refresh), expiresAt: new Date(Date.now() + refreshMs), revokedAt: null }));
    response.cookie('access_token', access, this.cookieOptions(accessMs));
    response.cookie('refresh_token', refresh, this.cookieOptions(refreshMs));
  }
  async register(dto: RegisterDto, response: Response) {
    const slug = dto.storeSlug.toLowerCase().trim();
    const email = dto.email.toLowerCase().trim();
    const passwordHash = await bcrypt.hash(dto.password, 12);
    try {
      const user = await this.dataSource.transaction(async manager => {
        const tenantRepo = manager.getRepository(Tenant), userRepo = manager.getRepository(User);
        const tenant = await tenantRepo.save(tenantRepo.create({ name: dto.storeName.trim(), slug }));
        return userRepo.save(userRepo.create({ tenantId: tenant.id, email, fullName: dto.fullName.trim(), passwordHash, role: 'OWNER' }));
      });
      await this.issueSession(user, response);
      return { user: { id: user.id, fullName: user.fullName, email: user.email }, store: { slug } };
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === '23505') throw new ConflictException('La tienda o el correo ya están registrados');
      throw error;
    }
  }
  async login(dto: LoginDto, response: Response) {
    const tenant = await this.tenants.findOne({ where: { slug: dto.storeSlug.toLowerCase(), isActive: true } });
    if (!tenant) throw new UnauthorizedException('Credenciales incorrectas');
    const user = await this.users.createQueryBuilder('user').addSelect('user.passwordHash').where('user.tenantId = :tenantId AND user.email = :email', { tenantId: tenant.id, email: dto.email.toLowerCase().trim() }).getOne();
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) throw new UnauthorizedException('Credenciales incorrectas');
    await this.issueSession(user, response);
    return { user: { id: user.id, fullName: user.fullName, email: user.email }, store: { slug: tenant.slug } };
  }
  async refresh(token: string | undefined, response: Response) {
    if (!token) throw new UnauthorizedException('Sesión no válida');
    let payload: { sub: string; tenantId: string; type: string };
    try { payload = await this.jwt.verifyAsync(token, { secret: this.config.getOrThrow<string>('AUTH_REFRESH_TOKEN_SECRET') }) as any; }
    catch { throw new UnauthorizedException('Sesión expirada'); }
    if (payload.type !== 'refresh' || !payload.sub || !payload.tenantId) throw new UnauthorizedException('Token no válido');
    const now = new Date(), hash = this.hashToken(token);
    const user = await this.dataSource.transaction(async manager => {
      const repo = manager.getRepository(RefreshToken);
      const stored = await repo.findOne({ where: { tokenHash: hash, tenantId: payload.tenantId, userId: payload.sub } });
      if (!stored || stored.revokedAt || stored.expiresAt <= now) throw new UnauthorizedException('Sesión revocada o expirada');
      const revoked = await repo.update({ id: stored.id, revokedAt: IsNull() }, { revokedAt: now });
      if (revoked.affected !== 1) throw new UnauthorizedException('La sesión ya fue utilizada');
      return manager.getRepository(User).findOne({ where: { id: payload.sub, tenantId: payload.tenantId } });
    });
    if (!user) throw new UnauthorizedException('Usuario no válido');
    await this.issueSession(user, response);
    return { status: 'refreshed' };
  }
  async logout(token: string | undefined, response: Response) {
    if (token) await this.refreshTokens.update({ tokenHash: this.hashToken(token), revokedAt: IsNull() }, { revokedAt: new Date() });
    const options = this.cookieOptions(0); response.clearCookie('access_token', options); response.clearCookie('refresh_token', options);
    return { status: 'logged_out' };
  }
  async me(userId: string, tenantId: string) {
    const user = await this.users.findOne({ where: { id: userId, tenantId }, relations: { tenant: true } });
    if (!user) throw new UnauthorizedException('Sesión no válida');
    return { id: user.id, email: user.email, fullName: user.fullName, role: user.role, tenant: { id: user.tenant.id, name: user.tenant.name, slug: user.tenant.slug } };
  }
}