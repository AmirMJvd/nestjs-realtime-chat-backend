import { IsNotEmpty, IsUUID } from 'class-validator';
import { PaginationParams } from 'src/common/pagination.params';

export class FindMessageDto extends PaginationParams {
  @IsNotEmpty()
  @IsUUID()
  roomId!: string;
}
