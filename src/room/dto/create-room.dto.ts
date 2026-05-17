import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  Matches,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { RoomType } from '../enum/room-type.enum';
import { RoomMemberDto } from 'src/room-users/dto/room-member.dto';
import { Type } from 'class-transformer';

export class CreateRoomDto {
  @IsString()
  @IsOptional()
  @MinLength(3, { message: 'name must be at least 3 characters' })
  @MaxLength(100)
  name?: string;

  @IsNotEmpty({ message: 'Room type is required' })
  @IsEnum(RoomType, { message: 'Invalid room type' })
  type!: RoomType;

  @IsString()
  @IsOptional()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'slug can only contain letters, numbers and underscores',
  })
  slug?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @IsString()
  @IsOptional()
  avatar?: string;

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoomMemberDto)
  members!: RoomMemberDto[];
}
