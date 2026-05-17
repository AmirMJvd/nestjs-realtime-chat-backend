import { 
  IsNotEmpty, 
  IsString, 
  MaxLength, 
  MinLength, 
  Matches 
} from 'class-validator';

export class RegisterDto {
  
  @IsString()
  @IsNotEmpty({ message: 'name is required' })
  @MinLength(2, { message: 'name is too short' })
  @MaxLength(50, { message: 'name is too long' })
  name!: string;

  @IsString()
  @IsNotEmpty({ message: 'username is required' })
  @MinLength(4, { message: 'username must be at least 4 characters' })
  @MaxLength(32, { message: 'username is too long' })
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'username can only contain letters, numbers, and underscores',
  })
  username!: string;

  @IsString()
  @IsNotEmpty({ message: 'password is required' })
  @MinLength(8, { message: 'password must be at least 8 characters' })
  @MaxLength(64, { message: 'password is too long' })
  password!: string;
}
