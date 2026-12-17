import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { CloudinaryService } from './cloudinary.service';
@ApiTags('Multimedia') @ApiCookieAuth('access-token') @Controller('media') @UseGuards(AccessTokenGuard)
export class CloudinaryController {
  constructor(private readonly service: CloudinaryService) {}
  @Get('upload-signature') @ApiOperation({ summary: 'Generar firma para cargar imágenes directamente a Cloudinary' }) @ApiResponse({ status: 200, description: 'Parámetros firmados para la carga.' }) @ApiResponse({ status: 503, description: 'Cloudinary no configurado.' })
  signature(@CurrentUser() user: AuthenticatedUser) { return this.service.createUploadSignature(user.tenantId); }
}