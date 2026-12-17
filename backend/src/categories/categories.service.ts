import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../database/entities';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
const slugify = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
@Injectable()
export class CategoriesService {
  constructor(@InjectRepository(Category) private readonly repo: Repository<Category>) {}
  async create(tenantId: string, dto: CreateCategoryDto) {
    const slug = slugify(dto.name);
    if (await this.repo.findOne({ where: { tenantId, slug } })) throw new ConflictException('Ya existe una categoría con ese nombre');
    return this.repo.save(this.repo.create({ tenantId, name: dto.name.trim(), slug, description: dto.description ?? null }));
  }
  findAll(tenantId: string) { return this.repo.find({ where: { tenantId }, order: { name: 'ASC' } }); }
  async update(tenantId: string, id: string, dto: UpdateCategoryDto) {
    const category = await this.repo.findOne({ where: { id, tenantId } });
    if (!category) throw new NotFoundException('Categoría no encontrada');
    if (dto.name && dto.name !== category.name) {
      category.name = dto.name.trim(); category.slug = slugify(dto.name);
    }
    if (dto.description !== undefined) category.description = dto.description;
    if (dto.isActive !== undefined) category.isActive = dto.isActive;
    try { return await this.repo.save(category); } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === '23505') throw new ConflictException('Ya existe una categoría con ese nombre');
      throw error;
    }
  }
  async remove(tenantId: string, id: string) {
    const result = await this.repo.delete({ id, tenantId });
    if (!result.affected) throw new NotFoundException('Categoría no encontrada');
    return { deleted: true };
  }
}