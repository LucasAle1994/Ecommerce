import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from './product.entity';
@Entity('product_images')
export class ProductImage {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column('uuid') productId!: string;
  @ManyToOne(() => Product, product => product.images, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'productId' }) product!: Product;
  @Column({ length: 500 }) url!: string;
  @Column({ length: 255, nullable: true }) publicId!: string | null;
  @Column({ type: 'int', default: 0 }) position!: number;
  @Column({ default: false }) isPrimary!: boolean;
}