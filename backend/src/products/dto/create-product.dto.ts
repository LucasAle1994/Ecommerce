import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsNumber, IsOptional, IsString, IsUUID, Length, Min, ValidateNested } from 'class-validator';
export class ProductVariantDto {
  @ApiProperty({ example: 'REM-NEG-M' }) @IsString() @Length(1, 80) sku!: string;
  @ApiPropertyOptional({ example: 'M' }) @IsOptional() @IsString() size?: string;
  @ApiPropertyOptional({ example: 'Negro' }) @IsOptional() @IsString() color?: string;
  @ApiPropertyOptional({ example: 10, minimum: 0 }) @IsOptional() @IsNumber() @Min(0) stock?: number;
  @ApiPropertyOptional({ example: 12999.9, minimum: 0 }) @IsOptional() @IsNumber() @Min(0) price?: number;
  @ApiPropertyOptional({ example: 48, description: 'Medida en centímetros.' }) @IsOptional() @IsNumber() @Min(0) chestWidth?: number;
  @ApiPropertyOptional({ example: 42, description: 'Medida en centímetros.' }) @IsOptional() @IsNumber() @Min(0) shoulders?: number;
  @ApiPropertyOptional({ example: 44, description: 'Medida en centímetros.' }) @IsOptional() @IsNumber() @Min(0) waist?: number;
  @ApiPropertyOptional({ example: 50, description: 'Medida en centímetros.' }) @IsOptional() @IsNumber() @Min(0) hips?: number;
  @ApiPropertyOptional({ example: 68, description: 'Medida en centímetros.' }) @IsOptional() @IsNumber() @Min(0) length?: number;
}
export class CreateProductDto {
  @ApiProperty({ example: 'Remera oversize de algodón' }) @IsString() @Length(2, 160) name!: string;
  @ApiPropertyOptional({ example: 'Remera de algodón 100%.' }) @IsOptional() @IsString() description?: string;
  @ApiProperty({ example: 15999.9, minimum: 0 }) @IsNumber() @Min(0) price!: number;
  @ApiPropertyOptional({ example: 18999.9, minimum: 0 }) @IsOptional() @IsNumber() @Min(0) compareAtPrice?: number;
  @ApiPropertyOptional({ format: 'uuid' }) @IsOptional() @IsUUID() categoryId?: string;
  @ApiPropertyOptional({ example: false }) @IsOptional() @IsBoolean() isPublished?: boolean;
  @ApiPropertyOptional({ type: [ProductVariantDto] }) @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => ProductVariantDto) variants?: ProductVariantDto[];
}