import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Tenant } from './tenant.entity';
import { Product } from './product.entity';
@Entity('categories')
@Index('UQ_categories_tenant_slug', ['tenantId', 'slug'], { unique: true })
export class Category {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column('uuid') tenantId!: string;
  @ManyToOne(() => Tenant, tenant => tenant.categories, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'tenantId' }) tenant!: Tenant;
  @Column({ length: 100 }) name!: string;
  @Column({ length: 120 }) slug!: string;
  @Column({ type: 'text', nullable: true }) description!: string | null;
  @Column({ default: true }) isActive!: boolean;
  @OneToMany(() => Product, product => product.category) products!: Product[];
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}