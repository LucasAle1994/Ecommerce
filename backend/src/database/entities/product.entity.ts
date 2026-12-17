import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Tenant } from './tenant.entity';
import { Category } from './category.entity';
import { ProductVariant } from './product-variant.entity';
import { ProductImage } from './product-image.entity';
@Entity('products')
@Index('UQ_products_tenant_slug', ['tenantId', 'slug'], { unique: true })
export class Product {
  @ApiProperty({ format: 'uuid' }) @PrimaryGeneratedColumn('uuid') id!: string;
  @ApiProperty({ format: 'uuid' }) @Column('uuid') tenantId!: string;
  @ManyToOne(() => Tenant, tenant => tenant.products, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'tenantId' }) tenant!: Tenant;
  @ApiPropertyOptional({ format: 'uuid', nullable: true }) @Column('uuid', { nullable: true }) categoryId!: string | null;
  @ManyToOne(() => Category, category => category.products, { nullable: true, onDelete: 'SET NULL' }) @JoinColumn({ name: 'categoryId' }) category!: Category | null;
  @ApiProperty({ example: 'Remera oversize' }) @Column({ length: 160 }) name!: string;
  @ApiProperty({ example: 'remera-oversize' }) @Column({ length: 180 }) slug!: string;
  @ApiPropertyOptional({ nullable: true }) @Column({ type: 'text', nullable: true }) description!: string | null;
  @ApiProperty({ example: '15999.90', description: 'Importe decimal en ARS.' }) @Column({ type: 'numeric', precision: 12, scale: 2 }) price!: string;
  @ApiPropertyOptional({ example: '18999.90', nullable: true }) @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true }) compareAtPrice!: string | null;
  @ApiProperty({ example: 'APPAREL' }) @Column({ length: 30, default: 'APPAREL' }) type!: string;
  @ApiProperty({ example: false }) @Column({ default: false }) isPublished!: boolean;
  @ApiProperty({ type: () => [ProductVariant] }) @OneToMany(() => ProductVariant, variant => variant.product, { cascade: true }) variants!: ProductVariant[];
  @ApiProperty({ type: () => [ProductImage] }) @OneToMany(() => ProductImage, image => image.product, { cascade: true }) images!: ProductImage[];
  @ApiProperty() @CreateDateColumn() createdAt!: Date;
  @ApiProperty() @UpdateDateColumn() updatedAt!: Date;
}