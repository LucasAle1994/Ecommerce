import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from './product.entity';
@Entity('product_images')
export class ProductImage {
  @ApiProperty({ format: 'uuid' }) @PrimaryGeneratedColumn('uuid') id!: string;
  @ApiProperty({ format: 'uuid' }) @Column('uuid') productId!: string;
  @ManyToOne(() => Product, product => product.images, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'productId' }) product!: Product;
  @ApiProperty({ example: 'https://res.cloudinary.com/demo/image/upload/sample.jpg' }) @Column({ length: 500 }) url!: string;
  @ApiPropertyOptional({ example: 'fashion-commerce/tenant-id/products/image-id', nullable: true }) @Column({ length: 255, nullable: true }) publicId!: string | null;
  @ApiProperty({ example: 0 }) @Column({ type: 'int', default: 0 }) position!: number;
  @ApiProperty({ example: true }) @Column({ default: false }) isPrimary!: boolean;
}