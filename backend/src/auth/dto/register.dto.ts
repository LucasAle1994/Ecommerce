import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Length, Matches, MaxLength } from 'class-validator';
export class RegisterDto {
  @ApiProperty({ example: 'Mi Tienda' }) @IsString() @Length(2, 80) storeName!: string;
  @ApiProperty({ example: 'mi-tienda', pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$' }) @IsString() @Length(3, 40) @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) storeSlug!: string;
  @ApiProperty({ example: 'María Pérez' }) @IsString() @Length(2, 100) fullName!: string;
  @ApiProperty({ example: 'maria@mitienda.com' }) @IsEmail() @MaxLength(180) email!: string;
  @ApiProperty({ example: 'UnaClaveSegura123', minLength: 10, maxLength: 72, format: 'password' }) @IsString() @Length(10, 72) password!: string;
}