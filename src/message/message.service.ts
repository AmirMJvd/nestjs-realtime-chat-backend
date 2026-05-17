import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Message } from './entities/message.entity';
import { Repository } from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import { RoomUsersService } from 'src/room-users/room-users.service';
import { RoomRole } from 'src/room-users/enum/room-role.enum';
import { RoomService } from 'src/room/room.service';
import { RoomType } from 'src/room/enum/room-type.enum';
import { FindMessageDto } from './dto/find-message.dto';
import { ChatGateway } from 'src/chat/chat.gateway';

@Injectable()
export class MessageService {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    private readonly roomUserService: RoomUsersService,
    private readonly roomService: RoomService,
    private readonly chatGateway: ChatGateway,
  ) {}

  public async create(
    createMessageDto: CreateMessageDto,
    user: User,
  ): Promise<Message> {
    const { roomId, content } = createMessageDto;

    const room = await this.roomService.findOne(roomId);
    if (room.type === RoomType.CHANNEL) {
      const hasPermission = await this.roomUserService.hasRole(
        roomId,
        user.id,
        [RoomRole.OWNER, RoomRole.ADMIN],
      );
      if (!hasPermission) {
        throw new ForbiddenException(
          'Only admins can send messages in this channel',
        );
      }
    } else {
      const isMember = await this.roomUserService.hasRole(roomId, user.id, [
        RoomRole.OWNER,
        RoomRole.ADMIN,
        RoomRole.MEMBER,
      ]);
      if (!isMember) {
        throw new ForbiddenException('You are not a member of this room');
      }
    }

    const message = this.messageRepository.create({
      userId: user.id,
      roomId,
      content,
    });

    const res = await this.messageRepository.save(message);
    this.chatGateway.emitNewMessage(message.roomId, message);
    return res;
  }

  public async findAll(params: FindMessageDto): Promise<[Message[], number]> {
    return await this.messageRepository.findAndCount({
      where: { roomId: params.roomId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: params.limit,
      skip: params.offset,
    });
  }

  public async findOne(id: string): Promise<Message> {
    const message = await this.messageRepository.findOne({ where: { id } });
    if (!message) {
      throw new NotFoundException(`Message not found`);
    }
    return message;
  }

  public async update(
    id: string,
    updateMessageDto: UpdateMessageDto,
    user: User,
  ): Promise<Message> {
    const message = await this.findOne(id);

    if (message.userId !== user.id) {
      throw new ForbiddenException('You can only update your own messages');
    }

    if (updateMessageDto.content) {
      message.content = updateMessageDto.content;
    }

    const updated = await this.messageRepository.save(message);
    this.chatGateway.emitUpdateMessage(updated.roomId, updated);
    return updated;
  }

  public async remove(id: string, user: User) {
    const message = await this.findOne(id);
    if (message.userId !== user.id) throw new ForbiddenException();

    const roomId = message.roomId;
    await this.messageRepository.remove(message);

    this.chatGateway.emitRemoveMessage(roomId, id);

    return message;
  }
}
