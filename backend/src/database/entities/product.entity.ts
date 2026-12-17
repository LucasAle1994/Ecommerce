import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Tenant } from './tenant.entity';
import { Category } from './category.entity';
import { ProductVariant } from './product-variant.entity';
import { ProductImage } from './product-image.entity';
@Entity('products')
@Index('UQ_products_tenant_slug', ['tenantId', 'slug'], { unique: true })
export class Product {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column('uuid') tenantId!: string;
  @ManyToOne(() => Tenant, tenant => tenant.products, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'tenantId' }) tenant!: Tenant;
  @Column('uuid', { nullable: true }) categoryId!: string | null;
  @ManyToOne(() => Category, category => category.products, { nullable: true, onDelete: 'SET NULL' }) @JoinColumn({ name: 'categoryId' }) category!: Category | null;
  @Column({ length: 160 }) name!: string;
  @Column({ length: 180 }) slug!: string;
  @Column({ type: 'text', nullable: true }) description!: string | null;
  @Column({ type: 'numeric', precision: 12, scale: 2 }) price!: string;
  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true }) compareAtPrice!: string | null;
  @Column({ length: 30, default: 'APPAREL' }) type!: string;
  @Column({ default: false }) isPublished!: boolean;
  @OneToMany(() => ProductVariant, variant => variant.product, { cascade: true }) variants!: ProductVariant[];
  @OneToMany(() => ProductImage, image => image.product, { cascade: true }) images!: ProductImage[];
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}