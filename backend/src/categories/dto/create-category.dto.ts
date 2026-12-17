import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Length, MaxLength } from 'class-validator';
export class CreateCategoryDto {
  @ApiProperty({ example: 'Remeras' }) @IsString() @Length(2, 100) name!: string;
  @ApiPropertyOptional({ example: 'Remeras de algodón y otros tejidos.' }) @IsOptional() @IsString() @MaxLength(500) description?: string;
}