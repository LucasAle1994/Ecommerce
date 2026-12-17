import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { RefreshToken } from './refresh-token.entity';
import { Category } from './category.entity';
import { Product } from './product.entity';
@Entity('tenants')
@Index('UQ_tenants_slug', ['slug'], { unique: true })
export class Tenant {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ length: 100 }) name!: string;
  @Column({ length: 40 }) slug!: string;
  @Column({ default: true }) isActive!: boolean;
  @OneToMany(() => User, user => user.tenant) users!: User[];
  @OneToMany(() => RefreshToken, token => token.tenant) refreshTokens!: RefreshToken[];
  @OneToMany(() => Category, category => category.tenant) categories!: Category[];
  @OneToMany(() => Product, product => product.tenant) products!: Product[];
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}