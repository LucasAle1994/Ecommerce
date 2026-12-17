import { ApiProperty } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { RefreshToken } from './refresh-token.entity';
import { Category } from './category.entity';
import { Product } from './product.entity';
@Entity('tenants')
@Index('UQ_tenants_slug', ['slug'], { unique: true })
export class Tenant {
  @ApiProperty({ format: 'uuid' }) @PrimaryGeneratedColumn('uuid') id!: string;
  @ApiProperty({ example: 'Mi Tienda' }) @Column({ length: 100 }) name!: string;
  @ApiProperty({ example: 'mi-tienda' }) @Column({ length: 40 }) slug!: string;
  @ApiProperty({ example: true }) @Column({ default: true }) isActive!: boolean;
  @OneToMany(() => User, user => user.tenant) users!: User[];
  @OneToMany(() => RefreshToken, token => token.tenant) refreshTokens!: RefreshToken[];
  @OneToMany(() => Category, category => category.tenant) categories!: Category[];
  @OneToMany(() => Product, product => product.tenant) products!: Product[];
  @ApiProperty() @CreateDateColumn() createdAt!: Date;
  @ApiProperty() @UpdateDateColumn() updatedAt!: Date;
}