import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { Tenant, User, RefreshToken, Category, Product, ProductVariant, ProductImage, Customer, Order, OrderItem, InventoryMovement } from './entities';
export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [Tenant, User, RefreshToken, Category, Product, ProductVariant, ProductImage, Customer, Order, OrderItem, InventoryMovement],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
});
