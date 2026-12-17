import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@ApiTags('Categorías') @ApiCookieAuth('access-token') @Controller('categories') @UseGuards(AccessTokenGuard)
export class CategoriesController {
  constructor(private readonly service: CategoriesService) {}
  @Post() @ApiOperation({ summary: 'Crear categoría para el comercio actual' }) @ApiResponse({ status: 201, description: 'Categoría creada.' }) @ApiResponse({ status: 409, description: 'Ya existe una categoría con ese slug.' })
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateCategoryDto) { return this.service.create(user.tenantId, dto); }
  @Get() @ApiOperation({ summary: 'Listar categorías del comercio actual' }) @ApiResponse({ status: 200, description: 'Categorías ordenadas por nombre.' })
  findAll(@CurrentUser() user: AuthenticatedUser) { return this.service.findAll(user.tenantId); }
  @Patch(':id') @ApiOperation({ summary: 'Actualizar categoría' }) @ApiParam({ name: 'id', description: 'UUID de categoría' }) @ApiResponse({ status: 404, description: 'Categoría no encontrada.' })
  update(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpdateCategoryDto) { return this.service.update(user.tenantId, id, dto); }
  @Delete(':id') @ApiOperation({ summary: 'Eliminar categoría' }) @ApiParam({ name: 'id', description: 'UUID de categoría' }) @ApiResponse({ status: 200, description: 'Categoría eliminada.' }) @ApiResponse({ status: 404, description: 'Categoría no encontrada.' })
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) { return this.service.remove(user.tenantId, id); }
}