import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomUUID } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService, private readonly config: ConfigService) {}
  private get production() { return this.config.get('NODE_ENV') === 'production'; }
  private cookieOptions(maxAge: number) {
    const domain = this.config.get<string>('AUTH_COOKIE_DOMAIN');
    return { httpOnly: true, secure: this.production, sameSite: 'lax' as const, path: '/', maxAge, ...(domain ? {domain} : {}) };
  }
  private hashToken(token: string) { return createHash('sha256').update(token).digest('hex'); }
  private async issueSession(user: {id:string;tenantId:string;role:string}, response: Response) {
    const accessTtl = this.config.get<string>('AUTH_ACCESS_TOKEN_TTL', '15m');
    const refreshTtl = this.config.get<string>('AUTH_REFRESH_TOKEN_TTL', '7d');
    const access = await this.jwt.signAsync({tenantId:user.tenantId,role:user.role,type:'access'}, {subject:user.id,secret:this.config.getOrThrow('AUTH_ACCESS_TOKEN_SECRET'),expiresIn:accessTtl as any});
    const refresh = await this.jwt.signAsync({tenantId:user.tenantId,type:'refresh',nonce:randomUUID()}, {subject:user.id,secret:this.config.getOrThrow('AUTH_REFRESH_TOKEN_SECRET'),expiresIn:refreshTtl as any});
    const days = Number.parseInt(refreshTtl,10) || 7;
    await this.prisma.refreshToken.create({data:{tenantId:user.tenantId,userId:user.id,tokenHash:this.hashToken(refresh),expiresAt:new Date(Date.now()+days*86400000)}});
    response.cookie('access_token',access,this.cookieOptions(15*60*1000));
    response.cookie('refresh_token',refresh,this.cookieOptions(days*86400000));
  }
  async register(dto:RegisterDto,response:Response) {
    const slug=dto.storeSlug.toLowerCase();
    if(await this.prisma.tenant.findUnique({where:{slug}})) throw new ConflictException('Ese identificador de tienda ya está en uso');
    const passwordHash=await bcrypt.hash(dto.password,12);
    try {
      const user=await this.prisma.$transaction(async tx=>{
        const tenant=await tx.tenant.create({data:{name:dto.storeName.trim(),slug}});
        return tx.user.create({data:{tenantId:tenant.id,email:dto.email.toLowerCase().trim(),fullName:dto.fullName.trim(),passwordHash,role:'OWNER'},select:{id:true,tenantId:true,role:true,fullName:true,email:true}});
      });
      await this.issueSession(user,response);
      return {user:{id:user.id,fullName:user.fullName,email:user.email},store:{slug}};
    } catch(error) { if(error && typeof error==='object' && 'code' in error && error.code==='P2002') throw new ConflictException('La tienda o el correo ya están registrados'); throw error; }
  }
  async login(dto:LoginDto,response:Response) {
    const tenant=await this.prisma.tenant.findUnique({where:{slug:dto.storeSlug.toLowerCase()},select:{id:true,isActive:true}});
    if(!tenant?.isActive) throw new UnauthorizedException('Credenciales incorrectas');
    const user=await this.prisma.user.findUnique({where:{tenantId_email:{tenantId:tenant.id,email:dto.email.toLowerCase().trim()}}});
    if(!user || !(await bcrypt.compare(dto.password,user.passwordHash))) throw new UnauthorizedException('Credenciales incorrectas');
    await this.issueSession(user,response);
    return {user:{id:user.id,fullName:user.fullName,email:user.email},store:{slug:dto.storeSlug}};
  }
  async refresh(token:string|undefined,response:Response) {
    if(!token) throw new UnauthorizedException('Sesión no válida');
    let payload:{sub:string;tenantId:string;type:string};
    try { payload=await this.jwt.verifyAsync(token,{secret:this.config.getOrThrow<string>('AUTH_REFRESH_TOKEN_SECRET')}); } catch { throw new UnauthorizedException('Sesión expirada'); }
    if(payload.type!=='refresh'||!payload.sub||!payload.tenantId) throw new UnauthorizedException('Token no válido');
    const stored=await this.prisma.refreshToken.findUnique({where:{tokenHash:this.hashToken(token)}});
    if(!stored||stored.revokedAt||stored.expiresAt<=new Date()) throw new UnauthorizedException('Sesión revocada o expirada');
    await this.prisma.refreshToken.update({where:{id:stored.id},data:{revokedAt:new Date()}});
    const user=await this.prisma.user.findFirst({where:{id:payload.sub,tenantId:payload.tenantId},select:{id:true,tenantId:true,role:true}});
    if(!user) throw new UnauthorizedException('Usuario no válido');
    await this.issueSession(user,response);
    return {status:'refreshed'};
  }
  async logout(token:string|undefined,response:Response) {
    if(token) await this.prisma.refreshToken.updateMany({where:{tokenHash:this.hashToken(token),revokedAt:null},data:{revokedAt:new Date()}});
    const options=this.cookieOptions(0); response.clearCookie('access_token',options); response.clearCookie('refresh_token',options);
    return {status:'logged_out'};
  }
  async me(userId:string,tenantId:string) {
    const user=await this.prisma.user.findFirst({where:{id:userId,tenantId},select:{id:true,email:true,fullName:true,role:true,tenant:{select:{id:true,name:true,slug:true}}}});
    if(!user) throw new UnauthorizedException('Sesión no válida'); return user;
  }
}
