import { IsEmail, IsString, Length, MaxLength } from 'class-validator';
export class LoginDto {
  @IsString() @Length(3, 40) storeSlug!: string;
  @IsEmail() @MaxLength(180) email!: string;
  @IsString() @Length(1, 72) password!: string;
}
