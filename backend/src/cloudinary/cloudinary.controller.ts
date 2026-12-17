import { Controller, Get, UseGuards } from '@nestjs/common';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { CloudinaryService } from './cloudinary.service';
@Controller('media') @UseGuards(AccessTokenGuard)
export class CloudinaryController {
  constructor(private readonly service: CloudinaryService) {}
  @Get('upload-signature') signature(@CurrentUser() user: AuthenticatedUser) { return this.service.createUploadSignature(user.tenantId); }
}