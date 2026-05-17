import { IsEnum, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';
import { RoomRole } from '../enum/room-role.enum';

export class RoomMemberDto  {
  @IsUUID()
  @IsNotEmpty()
  userId!: string;

  @IsEnum(RoomRole)
  @IsOptional()
  role?: RoomRole;
}
