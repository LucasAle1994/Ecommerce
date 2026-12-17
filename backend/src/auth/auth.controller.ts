import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AccessTokenGuard } from './guards/access-token.guard';
import { AuthenticatedUser, CurrentUser } from './decorators/current-user.decorator';
@Controller('auth')
export class AuthController {
  constructor(private readonly auth:AuthService) {}
  @Post('register') register(@Body() dto:RegisterDto,@Res({passthrough:true}) res:Response){return this.auth.register(dto,res);}
  @Post('login') login(@Body() dto:LoginDto,@Res({passthrough:true}) res:Response){return this.auth.login(dto,res);}
  @Post('refresh') refresh(@Req() req:Request,@Res({passthrough:true}) res:Response){return this.auth.refresh(req.cookies?.['refresh_token'],res);}
  @Post('logout') logout(@Req() req:Request,@Res({passthrough:true}) res:Response){return this.auth.logout(req.cookies?.['refresh_token'],res);}
  @Get('me') @UseGuards(AccessTokenGuard) me(@CurrentUser() user:AuthenticatedUser){return this.auth.me(user.userId,user.tenantId);}
}
