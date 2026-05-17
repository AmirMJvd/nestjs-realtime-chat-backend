import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { FindUserDto } from './dto/find-user.dto';
import { PaginationResponse } from 'src/common/pagination.response';
import { User } from './entities/user.entity';
import { FindOneParams } from 'src/common/find-one.params';
import { Roles } from 'src/auth/decorator/roles.decorator';
import { UserRole } from './enum/user-role.enum';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { Public } from 'src/auth/decorator/public.decorator';

@Controller('users')
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  public async create(
    @Body() createUserDto: CreateUserDto,
  ): Promise<Partial<User>> {
    return await this.usersService.create(createUserDto);
  }

  @Get()
  public async findAll(
    @Query() filters: FindUserDto,
  ): Promise<PaginationResponse<Partial<User>>> {
    const [data, total] = await this.usersService.findAll(filters);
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
  public async findOne(@Param() params: FindOneParams): Promise<Partial<User>> {
    return await this.usersService.findOne(params.id);
  }

  @Patch(':id')
  public async update(
    @Param() params: FindOneParams,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<Partial<User>> {
    return await this.usersService.update(params.id, updateUserDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  public async remove(@Param() params: FindOneParams): Promise<void> {
    return await this.usersService.remove(params.id);
  }
}
