import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { PasswordService } from './password/password.service';
import { UserRole } from './enum/user-role.enum';
import { FindUserDto } from './dto/find-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
    private readonly passwordService: PasswordService,
  ) {}

  public async create(createUserDto: CreateUserDto): Promise<Partial<User>> {
    const existingUser = await this.findUserByUserName(createUserDto.username);
    if (existingUser) {
      throw new ConflictException('Username already exists');
    }

    const hashPassword = await this.passwordService.hash(
      createUserDto.password,
    );

    const user = this.usersRepository.create({
      ...createUserDto,
      role: UserRole.USER,
      password: hashPassword,
    });

    const savedUser = await this.usersRepository.save(user);
    const { password, ...result } = savedUser;
    return result;
  }

  public async findAll(
    filters: FindUserDto,
  ): Promise<[Partial<User>[], number]> {
    const query = this.usersRepository.createQueryBuilder('user');

    query.select([
      'user.id',
      'user.username',
      'user.name',
      'user.bio',
      'user.role',
      'user.createdAt',
    ]);

    if (filters.username?.trim()) {
      query.andWhere('user.username ILIKE :username', {
        username: `%${filters.username}%`,
      });
    }

    if (filters.role !== undefined) {
      query.andWhere('user.role = :role', { role: filters.role });
    }

    query.orderBy('user.createdAt', 'ASC');
    query.skip(filters.offset).take(filters.limit);

    return await query.getManyAndCount();
  }

  public async findOne(id: string): Promise<Partial<User>> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    const { password, ...result } = user;
    return result;
  }

  public async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<Partial<User>> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    if (updateUserDto.username) user.username = updateUserDto.username;
    if (updateUserDto.name) user.name = updateUserDto.name;
    if (updateUserDto.bio) user.bio = updateUserDto.bio;

    const updatedUser = await this.usersRepository.save(user);
    const { password, ...result } = updatedUser;
    return result;
  }

  public async findUserByUserName(username: string): Promise<User | null> {
    return await this.usersRepository.findOne({ where: { username } });
  }

  public async remove(id: string): Promise<void> {
    const result = await this.usersRepository.softDelete(id);
    if (result.affected === 0) {
      throw new NotFoundException('User not found');
    }
  }
}
