import { 
  IsNotEmpty, 
  IsString, 
  MaxLength, 
  MinLength, 
  Matches, 
  IsOptional 
} from 'class-validator';

export class CreateUserDto {
  
  @IsString()
  @IsNotEmpty({ message: 'name should not be empty' })
  @MinLength(2, { message: 'name is too short' })
  @MaxLength(50, { message: 'name is too long' })
  name!: string;

  @IsString()
  @IsNotEmpty({ message: 'username should not be empty' })
  @MinLength(4, { message: 'username must be at least 4 characters long' })
  @MaxLength(32, { message: 'username cannot exceed 32 characters' })
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'username can only contain letters, numbers, and underscores',
  })
  username!: string;

  @IsString()
  @IsNotEmpty({ message: 'password should not be empty' })
  @MinLength(8, { message: 'password must be at least 8 characters long' })
  @MaxLength(64, { message: 'password is too long' })
  password!: string;

  @IsString()
  @IsOptional()
  @MaxLength(150, { message: 'bio cannot exceed 150 characters' })
  bio?: string;
}
