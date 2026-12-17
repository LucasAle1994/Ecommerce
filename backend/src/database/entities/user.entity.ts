import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Tenant } from './tenant.entity';
import { RefreshToken } from './refresh-token.entity';
@Entity('users')
@Index('UQ_users_tenant_email', ['tenantId', 'email'], { unique: true })
export class User {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column('uuid') tenantId!: string;
  @ManyToOne(() => Tenant, tenant => tenant.users, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'tenantId' }) tenant!: Tenant;
  @Column({ length: 180 }) email!: string;
  @Column({ length: 100 }) fullName!: string;
  @Column({ length: 255, select: false }) passwordHash!: string;
  @Column({ length: 20, default: 'OWNER' }) role!: string;
  @OneToMany(() => RefreshToken, token => token.user) refreshTokens!: RefreshToken[];
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}