import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { Tenant, User, RefreshToken, Category, Product, ProductVariant, ProductImage, Customer, Order, OrderItem, InventoryMovement } from './database/entities';
import { ProductsModule } from './products/products.module';
import { CategoriesModule } from './categories/categories.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { CustomersModule } from './customers/customers.module';
import { OrdersModule } from './orders/orders.module';
import { InventoryModule } from './inventory/inventory.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.getOrThrow<string>('DATABASE_URL'),
        entities: [Tenant, User, RefreshToken, Category, Product, ProductVariant, ProductImage, Customer, Order, OrderItem, InventoryMovement],
        synchronize: config.get('DB_SYNCHRONIZE') === 'true',
        autoLoadEntities: true,
        retryAttempts: 5,
        retryDelay: 3000,
      }),
    }),
    AuthModule, HealthModule, ProductsModule, CategoriesModule, CloudinaryModule,
    CustomersModule, OrdersModule, InventoryModule,
  ],
})
export class AppModule {}
