import { IsArray, IsEnum, IsNotEmpty, IsOptional, IsUUID, ValidateNested } from 'class-validator';
import { RoomRole } from '../enum/room-role.enum';
import { Type } from 'class-transformer';
import { RoomMemberDto } from './room-member.dto';

export class CreateRoomUserDto {
  @IsUUID()
  @IsNotEmpty()
  roomId!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoomMemberDto ) 
  users!: RoomMemberDto [];
}
