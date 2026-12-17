import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Product } from './product.entity';
@Entity('product_variants')
@Index('UQ_product_variants_product_sku', ['productId', 'sku'], { unique: true })
export class ProductVariant {
  @ApiProperty({ format: 'uuid' }) @PrimaryGeneratedColumn('uuid') id!: string;
  @ApiProperty({ format: 'uuid' }) @Column('uuid') productId!: string;
  @ManyToOne(() => Product, product => product.variants, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'productId' }) product!: Product;
  @ApiProperty({ example: 'REM-NEG-M' }) @Column({ length: 80 }) sku!: string;
  @ApiPropertyOptional({ example: 'M', nullable: true }) @Column({ length: 40, nullable: true }) size!: string | null;
  @ApiPropertyOptional({ example: 'Negro', nullable: true }) @Column({ length: 40, nullable: true }) color!: string | null;
  @ApiProperty({ example: 10 }) @Column({ type: 'int', default: 0 }) stock!: number;
  @ApiPropertyOptional({ example: '12999.90', nullable: true }) @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true }) price!: string | null;
  @ApiPropertyOptional({ example: '48.00', description: 'Medida en centímetros.', nullable: true }) @Column({ type: 'numeric', precision: 7, scale: 2, nullable: true }) chestWidth!: string | null;
  @ApiPropertyOptional({ example: '42.00', description: 'Medida en centímetros.', nullable: true }) @Column({ type: 'numeric', precision: 7, scale: 2, nullable: true }) shoulders!: string | null;
  @ApiPropertyOptional({ example: '44.00', description: 'Medida en centímetros.', nullable: true }) @Column({ type: 'numeric', precision: 7, scale: 2, nullable: true }) waist!: string | null;
  @ApiPropertyOptional({ example: '50.00', description: 'Medida en centímetros.', nullable: true }) @Column({ type: 'numeric', precision: 7, scale: 2, nullable: true }) hips!: string | null;
  @ApiPropertyOptional({ example: '68.00', description: 'Medida en centímetros.', nullable: true }) @Column({ type: 'numeric', precision: 7, scale: 2, nullable: true }) length!: string | null;
  @ApiProperty() @UpdateDateColumn() updatedAt!: Date;
}