import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Length, MaxLength } from 'class-validator';
export class LoginDto {
  @ApiProperty({ example: 'mi-tienda', description: 'Slug del comercio al que pertenece el usuario.' })
  @IsString() @Length(3, 40) storeSlug!: string;
  @ApiProperty({ example: 'usuario@tienda.com' })
  @IsEmail() @MaxLength(180) email!: string;
  @ApiProperty({ example: 'UnaClaveSegura123', minLength: 1, maxLength: 72, format: 'password' })
  @IsString() @Length(1, 72) password!: string;
}