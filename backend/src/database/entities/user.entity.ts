import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Tenant } from './tenant.entity';
import { RefreshToken } from './refresh-token.entity';
@Entity('users')
@Index('UQ_users_tenant_email', ['tenantId', 'email'], { unique: true })
export class User {
  @ApiProperty({ format: 'uuid' }) @PrimaryGeneratedColumn('uuid') id!: string;
  @ApiProperty({ format: 'uuid' }) @Column('uuid') tenantId!: string;
  @ManyToOne(() => Tenant, tenant => tenant.users, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'tenantId' }) tenant!: Tenant;
  @ApiProperty({ example: 'usuario@tienda.com' }) @Column({ length: 180 }) email!: string;
  @ApiProperty({ example: 'María Pérez' }) @Column({ length: 100 }) fullName!: string;
  @ApiHideProperty() @Column({ length: 255, select: false }) passwordHash!: string;
  @ApiProperty({ example: 'OWNER' }) @Column({ length: 20, default: 'OWNER' }) role!: string;
  @OneToMany(() => RefreshToken, token => token.user) refreshTokens!: RefreshToken[];
  @ApiProperty() @CreateDateColumn() createdAt!: Date;
  @ApiProperty() @UpdateDateColumn() updatedAt!: Date;
}