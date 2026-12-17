import { IsEmail, IsString, Length, Matches, MaxLength } from 'class-validator';
export class RegisterDto {
  @IsString() @Length(2, 80) storeName!: string;
  @IsString() @Length(3, 40) @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) storeSlug!: string;
  @IsString() @Length(2, 100) fullName!: string;
  @IsEmail() @MaxLength(180) email!: string;
  @IsString() @Length(10, 72) password!: string;
}
