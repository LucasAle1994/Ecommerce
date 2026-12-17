import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Tenant } from './tenant.entity';
import { Product } from './product.entity';
@Entity('categories')
@Index('UQ_categories_tenant_slug', ['tenantId', 'slug'], { unique: true })
export class Category {
  @ApiProperty({ format: 'uuid' }) @PrimaryGeneratedColumn('uuid') id!: string;
  @ApiProperty({ format: 'uuid' }) @Column('uuid') tenantId!: string;
  @ManyToOne(() => Tenant, tenant => tenant.categories, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'tenantId' }) tenant!: Tenant;
  @ApiProperty({ example: 'Remeras' }) @Column({ length: 100 }) name!: string;
  @ApiProperty({ example: 'remeras' }) @Column({ length: 120 }) slug!: string;
  @ApiPropertyOptional({ example: 'Remeras de algodón.', nullable: true }) @Column({ type: 'text', nullable: true }) description!: string | null;
  @ApiProperty({ example: true }) @Column({ default: true }) isActive!: boolean;
  @OneToMany(() => Product, product => product.category) products!: Product[];
  @ApiProperty() @CreateDateColumn() createdAt!: Date;
  @ApiProperty() @UpdateDateColumn() updatedAt!: Date;
}