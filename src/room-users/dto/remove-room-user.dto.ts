import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class RemoveRoomUserParams {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  userId!: string;

  @IsString()
  @IsNotEmpty()
  @IsUUID()
  roomId!: string;
}
