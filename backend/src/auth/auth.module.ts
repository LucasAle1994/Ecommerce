import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tenant, User, RefreshToken } from '../database/entities';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AccessTokenGuard } from './guards/access-token.guard';
@Module({ imports: [JwtModule.register({}), TypeOrmModule.forFeature([Tenant, User, RefreshToken])], controllers: [AuthController], providers: [AuthService, AccessTokenGuard], exports: [AccessTokenGuard] })
export class AuthModule {}