import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNumber, IsOptional, IsString, IsUUID, Length, Min } from 'class-validator';
export class UpdateProductDto {
  @ApiPropertyOptional({ example: 'Remera oversize' }) @IsOptional() @IsString() @Length(2, 160) name?: string;
  @ApiPropertyOptional({ example: 'Descripción actualizada.' }) @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional({ example: 15999.9, minimum: 0 }) @IsOptional() @IsNumber() @Min(0) price?: number;
  @ApiPropertyOptional({ example: 18999.9, minimum: 0, nullable: true }) @IsOptional() @IsNumber() @Min(0) compareAtPrice?: number | null;
  @ApiPropertyOptional({ format: 'uuid', nullable: true }) @IsOptional() @IsUUID() categoryId?: string | null;
  @ApiPropertyOptional({ example: true }) @IsOptional() @IsBoolean() isPublished?: boolean;
}