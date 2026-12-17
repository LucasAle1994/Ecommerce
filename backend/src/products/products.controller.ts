import { Body, Controller, DefaultValuePipe, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

@ApiTags('Productos') @ApiCookieAuth('access-token') @Controller('products') @UseGuards(AccessTokenGuard)
export class ProductsController {
  constructor(private readonly service: ProductsService) {}
  @Post() @ApiOperation({ summary: 'Crear producto con variantes opcionales' }) @ApiResponse({ status: 201, description: 'Producto creado.' }) @ApiResponse({ status: 400, description: 'Datos inválidos o categoría ajena.' })
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateProductDto) { return this.service.create(user.tenantId, dto); }

  @Get() @ApiOperation({ summary: 'Listar productos del comercio autenticado' }) @ApiQuery({ name: 'page', required: false, type: Number, example: 1 }) @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 }) @ApiResponse({ status: 200, description: 'Listado paginado.' })
  findAll(@CurrentUser() user: AuthenticatedUser, @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number, @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number) { return this.service.findAll(user.tenantId, Math.max(1, page), Math.min(100, Math.max(1, limit))); }

  @Get(':id') @ApiOperation({ summary: 'Obtener producto por ID' }) @ApiParam({ name: 'id', description: 'UUID del producto' }) @ApiResponse({ status: 200, description: 'Detalle del producto.' }) @ApiResponse({ status: 404, description: 'Producto no encontrado.' })
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) { return this.service.findOne(user.tenantId, id); }

  @Patch(':id') @ApiOperation({ summary: 'Actualizar datos generales del producto' }) @ApiParam({ name: 'id', description: 'UUID del producto' }) @ApiResponse({ status: 200, description: 'Producto actualizado.' })
  update(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpdateProductDto) { return this.service.update(user.tenantId, id, dto); }

  @Delete(':id') @ApiOperation({ summary: 'Eliminar producto' }) @ApiParam({ name: 'id', description: 'UUID del producto' }) @ApiResponse({ status: 200, description: 'Producto eliminado.' }) @ApiResponse({ status: 404, description: 'Producto no encontrado.' })
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) { return this.service.remove(user.tenantId, id); }
}