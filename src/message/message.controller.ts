import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { MessageService } from './message.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import { GetUser } from 'src/auth/decorator/get-user.decorator';
import { User } from 'src/users/entities/user.entity';
import { Message } from './entities/message.entity';
import { FindOneParams } from 'src/common/find-one.params';
import { FindMessageDto } from './dto/find-message.dto';
import { PaginationResponse } from 'src/common/pagination.response';

@Controller('message')
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  @Post()
  public async create(
    @Body() createMessageDto: CreateMessageDto,
    @GetUser() user: User,
  ): Promise<Message> {
    return await this.messageService.create(createMessageDto, user);
  }

  @Get()
  public async findAll(
    @Query() params: FindMessageDto,
  ): Promise<PaginationResponse<Message>> {
    const [items, total] = await this.messageService.findAll(params);
    return {
      data: items,
      meta: {
        total: total,
        limit: params.limit,
        offset: params.offset,
      },
    };
  }

  @Get(':id')
  public async findOne(@Param() params: FindOneParams): Promise<Message> {
    return await this.messageService.findOne(params.id);
  }

  @Patch(':id')
  public async update(
    @Param() params: FindOneParams,
    @Body() updateMessageDto: UpdateMessageDto,
    @GetUser() user: User,
  ): Promise<Message> {
    return await this.messageService.update(params.id, updateMessageDto, user);
  }

  @Delete(':id')
  public async remove(
    @Param() params: FindOneParams,
    @GetUser() user: User,
  ): Promise<Message> {
    return await this.messageService.remove(params.id, user);
  }
}
