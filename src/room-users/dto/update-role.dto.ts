import { IsEnum } from 'class-validator';
import { RoomRole } from '../enum/room-role.enum';

export class UpdateRoleDto {
  @IsEnum(RoomRole)
  role: RoomRole;
}
