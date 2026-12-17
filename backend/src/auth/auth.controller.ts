import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AccessTokenGuard } from './guards/access-token.guard';
import { AuthenticatedUser, CurrentUser } from './decorators/current-user.decorator';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Post('register') @ApiOperation({ summary: 'Registrar un comercio y su usuario propietario' }) @ApiResponse({ status: 201, description: 'Comercio y usuario creados; establece cookies de sesión.' }) @ApiResponse({ status: 409, description: 'Slug o correo ya registrado.' })
  register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) { return this.auth.register(dto, res); }

  @Post('login') @HttpCode(HttpStatus.OK) @ApiOperation({ summary: 'Iniciar sesión en un comercio' }) @ApiResponse({ status: 200, description: 'Sesión iniciada mediante cookies HttpOnly.' }) @ApiResponse({ status: 401, description: 'Credenciales incorrectas.' })
  login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) { return this.auth.login(dto, res); }

  @Post('refresh') @HttpCode(HttpStatus.OK) @ApiOperation({ summary: 'Rotar refresh token' }) @ApiResponse({ status: 200, description: 'Sesión renovada.' }) @ApiResponse({ status: 401, description: 'Refresh token inválido, vencido o ya utilizado.' })
  refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) { return this.auth.refresh(req.cookies?.['refresh_token'], res); }

  @Post('logout') @HttpCode(HttpStatus.OK) @ApiOperation({ summary: 'Cerrar sesión y revocar refresh token' }) @ApiResponse({ status: 200, description: 'Cookies eliminadas.' })
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) { return this.auth.logout(req.cookies?.['refresh_token'], res); }

  @Get('me') @UseGuards(AccessTokenGuard) @ApiCookieAuth('access-token') @ApiOperation({ summary: 'Obtener usuario y comercio de la sesión actual' }) @ApiResponse({ status: 200, description: 'Perfil autenticado.' }) @ApiResponse({ status: 401, description: 'No autenticado.' })
  me(@CurrentUser() user: AuthenticatedUser) { return this.auth.me(user.userId, user.tenantId); }
}