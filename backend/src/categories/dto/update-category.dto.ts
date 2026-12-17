import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, Length, MaxLength } from 'class-validator';
export class UpdateCategoryDto {
  @ApiPropertyOptional({ example: 'Remeras básicas' }) @IsOptional() @IsString() @Length(2, 100) name?: string;
  @ApiPropertyOptional({ example: 'Descripción actualizada.' }) @IsOptional() @IsString() @MaxLength(500) description?: string;
  @ApiPropertyOptional({ example: true }) @IsOptional() @IsBoolean() isActive?: boolean;
}