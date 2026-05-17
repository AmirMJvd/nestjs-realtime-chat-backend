import { PaginationParams } from 'src/common/pagination.params';
import { UserRole } from '../enum/user-role.enum';
import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class FindUserDto extends PaginationParams {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  username?: string;

  @IsOptional()
  @Type(() => Number)
  @IsEnum(UserRole)
  role!: UserRole;
}
