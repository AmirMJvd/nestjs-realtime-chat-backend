import { IsEnum, IsOptional, IsString, MinLength, IsInt } from 'class-validator';
import { RoomType } from '../enum/room-type.enum';
import { Type } from 'class-transformer';
import { PaginationParams } from 'src/common/pagination.params';

export class FindRoomAdminDto extends PaginationParams {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsEnum(RoomType)
  type?: RoomType;
}
