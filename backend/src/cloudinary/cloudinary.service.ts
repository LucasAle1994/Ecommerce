import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
@Injectable()
export class CloudinaryService {
  constructor(private readonly config: ConfigService) {}
  createUploadSignature(tenantId: string) {
    const cloudName = this.config.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.config.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.config.get<string>('CLOUDINARY_API_SECRET');
    if (!cloudName || !apiKey || !apiSecret) throw new ServiceUnavailableException('Cloudinary no está configurado');
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `fashion-commerce/${tenantId}/products`;
    const params = { timestamp, folder };
    return { cloudName, apiKey, timestamp, folder, signature: cloudinary.utils.api_sign_request(params, apiSecret) };
  }
}