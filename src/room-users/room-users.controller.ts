import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { RoomUsersService } from './room-users.service';
import { CreateRoomUserDto } from './dto/create-room-user.dto';
import { GetUser } from 'src/auth/decorator/get-user.decorator';
import { User } from 'src/users/entities/user.entity';
import { FindOneParams } from 'src/common/find-one.params';
import { RemoveRoomUserParams } from './dto/remove-room-user.dto';
import { RoomRole } from './enum/room-role.enum';
import { JwtAuthGuard } from 'src/auth/guard/jwt-auth.guard';
import { UpdateRoleDto } from './dto/update-role.dto';

@Controller('room-users')
@UseGuards(JwtAuthGuard)
export class RoomUsersController {
  constructor(private readonly roomUsersService: RoomUsersService) {}

  @Post()
  async addMember(
    @Body() createRoomUserDto: CreateRoomUserDto,
    @GetUser() user: User,
  ) {
    return await this.roomUsersService.addMember(createRoomUserDto, user);
  }

  @Get('user-room')
  public async findUserRoom(@GetUser() user: User) {
    return await this.roomUsersService.findUserRoom(user);
  }

  @Get(':id')
  async getRoomMembers(@Param() params: FindOneParams) {
    return await this.roomUsersService.getRoomMembers(params.id);
  }

  @Patch(':roomId/:userId')
  async updateRole(
    @Param() params: RemoveRoomUserParams,
    @Body() updateRoleDto: UpdateRoleDto,
    @GetUser() user: User,
  ) {
    return await this.roomUsersService.updateRole(
      params.roomId,
      params.userId,
      updateRoleDto.role,
      user,
    );
  }

  @Delete(':roomId/:userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeMember(
    @Param() params: RemoveRoomUserParams,
    @GetUser() user: User,
  ) {
    await this.roomUsersService.removeMember(
      params.roomId,
      params.userId,
      user,
    );
  }
}
