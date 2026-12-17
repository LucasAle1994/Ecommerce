import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
@Controller('categories') @UseGuards(AccessTokenGuard)
export class CategoriesController {
  constructor(private readonly service: CategoriesService) {}
  @Post() create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateCategoryDto) { return this.service.create(user.tenantId, dto); }
  @Get() findAll(@CurrentUser() user: AuthenticatedUser) { return this.service.findAll(user.tenantId); }
  @Patch(':id') update(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpdateCategoryDto) { return this.service.update(user.tenantId, id, dto); }
  @Delete(':id') remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) { return this.service.remove(user.tenantId, id); }
}