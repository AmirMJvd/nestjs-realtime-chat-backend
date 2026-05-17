import { IsNotEmpty, IsUUID } from 'class-validator';

export class FindRoomUsersDto {
  @IsNotEmpty()
  @IsUUID()
  roomId!: string;
}
