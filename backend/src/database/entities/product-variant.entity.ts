import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Product } from './product.entity';
@Entity('product_variants')
@Index('UQ_product_variants_product_sku', ['productId', 'sku'], { unique: true })
export class ProductVariant {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column('uuid') productId!: string;
  @ManyToOne(() => Product, product => product.variants, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'productId' }) product!: Product;
  @Column({ length: 80 }) sku!: string;
  @Column({ length: 40, nullable: true }) size!: string | null;
  @Column({ length: 40, nullable: true }) color!: string | null;
  @Column({ type: 'int', default: 0 }) stock!: number;
  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true }) price!: string | null;
  @Column({ type: 'numeric', precision: 7, scale: 2, nullable: true }) chestWidth!: string | null;
  @Column({ type: 'numeric', precision: 7, scale: 2, nullable: true }) shoulders!: string | null;
  @Column({ type: 'numeric', precision: 7, scale: 2, nullable: true }) waist!: string | null;
  @Column({ type: 'numeric', precision: 7, scale: 2, nullable: true }) hips!: string | null;
  @Column({ type: 'numeric', precision: 7, scale: 2, nullable: true }) length!: string | null;
  @UpdateDateColumn() updatedAt!: Date;
}