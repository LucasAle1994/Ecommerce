import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
@ApiTags('Sistema')
@Controller('health')
export class HealthController {
  @Get() @ApiOperation({ summary: 'Verificar disponibilidad de la API' })
  check() { return { status: 'ok', service: 'fashion-commerce-api', timestamp: new Date().toISOString() }; }
}