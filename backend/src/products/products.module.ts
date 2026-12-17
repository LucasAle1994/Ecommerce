import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product, ProductVariant, Category } from '../database/entities';
import { AuthModule } from '../auth/auth.module';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
@Module({ imports: [TypeOrmModule.forFeature([Product, ProductVariant, Category]), AuthModule], controllers: [ProductsController], providers: [ProductsService] })
export class ProductsModule {}