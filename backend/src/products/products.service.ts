import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Category, Product, ProductVariant } from '../database/entities';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
const slugify = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly products: Repository<Product>,
    @InjectRepository(Category) private readonly categories: Repository<Category>,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}
  async create(tenantId: string, dto: CreateProductDto) {
    if (dto.categoryId && !await this.categories.findOne({ where: { id: dto.categoryId, tenantId } })) throw new BadRequestException('La categoría no pertenece a esta tienda');
    return this.dataSource.transaction(async manager => {
      const repo = manager.getRepository(Product);
      const product = repo.create({
        tenantId, categoryId: dto.categoryId ?? null, name: dto.name.trim(), slug: slugify(dto.name),
        description: dto.description ?? null, price: dto.price.toFixed(2),
        compareAtPrice: dto.compareAtPrice === undefined ? null : dto.compareAtPrice.toFixed(2),
        isPublished: dto.isPublished ?? false,
        variants: (dto.variants ?? []).map(v => manager.getRepository(ProductVariant).create({
          sku: v.sku, size: v.size ?? null, color: v.color ?? null, stock: v.stock ?? 0,
          price: v.price === undefined ? null : v.price.toFixed(2),
          chestWidth: v.chestWidth?.toFixed(2) ?? null, shoulders: v.shoulders?.toFixed(2) ?? null,
          waist: v.waist?.toFixed(2) ?? null, hips: v.hips?.toFixed(2) ?? null, length: v.length?.toFixed(2) ?? null,
        })),
      });
      try { return await repo.save(product); }
      catch (error) { if (error && typeof error === 'object' && 'code' in error && error.code === '23505') throw new BadRequestException('El slug o SKU ya existe'); throw error; }
    });
  }
  async findAll(tenantId: string, page = 1, limit = 20) {
    const [items, total] = await this.products.findAndCount({ where: { tenantId }, relations: { category: true, variants: true, images: true }, order: { createdAt: 'DESC' }, skip: (page - 1) * limit, take: limit });
    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }
  async findOne(tenantId: string, id: string) {
    const product = await this.products.findOne({ where: { id, tenantId }, relations: { category: true, variants: true, images: true } });
    if (!product) throw new NotFoundException('Producto no encontrado');
    return product;
  }
  async update(tenantId: string, id: string, dto: UpdateProductDto) {
    const product = await this.products.findOne({ where: { id, tenantId } });
    if (!product) throw new NotFoundException('Producto no encontrado');
    if (dto.categoryId) {
      if (!await this.categories.findOne({ where: { id: dto.categoryId, tenantId } })) throw new BadRequestException('La categoría no pertenece a esta tienda');
      product.categoryId = dto.categoryId;
    } else if (dto.categoryId === null) product.categoryId = null;
    if (dto.name !== undefined) { product.name = dto.name.trim(); product.slug = slugify(dto.name); }
    if (dto.description !== undefined) product.description = dto.description;
    if (dto.price !== undefined) product.price = dto.price.toFixed(2);
    if (dto.compareAtPrice !== undefined) product.compareAtPrice = dto.compareAtPrice === null ? null : dto.compareAtPrice.toFixed(2);
    if (dto.isPublished !== undefined) product.isPublished = dto.isPublished;
    return this.products.save(product);
  }
  async remove(tenantId: string, id: string) {
    const result = await this.products.delete({ id, tenantId });
    if (!result.affected) throw new NotFoundException('Producto no encontrado');
    return { deleted: true };
  }
}