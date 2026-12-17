import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsNumber, IsOptional, IsString, IsUUID, Length, Max, Min, ValidateNested } from 'class-validator';
export class ProductVariantDto {
  @IsString() @Length(1, 80) sku!: string;
  @IsOptional() @IsString() size?: string;
  @IsOptional() @IsString() color?: string;
  @IsOptional() @IsNumber() @Min(0) stock?: number;
  @IsOptional() @IsNumber() @Min(0) price?: number;
  @IsOptional() @IsNumber() @Min(0) chestWidth?: number;
  @IsOptional() @IsNumber() @Min(0) shoulders?: number;
  @IsOptional() @IsNumber() @Min(0) waist?: number;
  @IsOptional() @IsNumber() @Min(0) hips?: number;
  @IsOptional() @IsNumber() @Min(0) length?: number;
}
export class CreateProductDto {
  @IsString() @Length(2, 160) name!: string;
  @IsOptional() @IsString() description?: string;
  @IsNumber() @Min(0) price!: number;
  @IsOptional() @IsNumber() @Min(0) compareAtPrice?: number;
  @IsOptional() @IsUUID() categoryId?: string;
  @IsOptional() @IsBoolean() isPublished?: boolean;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => ProductVariantDto) variants?: ProductVariantDto[];
}