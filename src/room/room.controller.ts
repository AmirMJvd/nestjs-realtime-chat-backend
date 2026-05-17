import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { RoomService } from './room.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { Room } from './entities/room.entity';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { FindOneParams } from 'src/common/find-one.params';
import { FindRoomAdminDto } from './dto/find-room.admin.dto';
import { PaginationResponse } from 'src/common/pagination.response';
import { Roles } from 'src/auth/decorator/roles.decorator';
import { UserRole } from 'src/users/enum/user-role.enum';
import { GetUser } from 'src/auth/decorator/get-user.decorator';
import { User } from 'src/users/entities/user.entity';
import { JwtAuthGuard } from 'src/auth/guard/jwt-auth.guard'; 

@Controller('room')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  public async create(
    @Body() createRoomDto: CreateRoomDto,
    @GetUser() user: User,
  ): Promise<Room> {
    return await this.roomService.create(createRoomDto, user);
  }

  @Get('admin')
  @Roles(UserRole.ADMIN)
  public async adminFindAll(
    @Query() filters: FindRoomAdminDto,
  ): Promise<PaginationResponse<Room>> {
    const [data, total] = await this.roomService.adminFindAll(filters);
    return {
      data: data,
      meta: {
        total: total,
        limit: filters.limit,
        offset: filters.offset,
      },
    };
  }

  @Get(':id')
  public async findOne(@Param() params: FindOneParams): Promise<Room> {
    return await this.roomService.findOne(params.id);
  }

  @Patch(':id')
  public async update(
    @Param() params: FindOneParams,
    @Body() updateRoomDto: UpdateRoomDto,
    @GetUser() user: User,
  ): Promise<Room> {
    return await this.roomService.update(params.id, updateRoomDto, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT) 
  public async remove(
    @Param() params: FindOneParams,
    @GetUser() user: User,
  ): Promise<void> {
    await this.roomService.remove(params.id, user);
  }
}
