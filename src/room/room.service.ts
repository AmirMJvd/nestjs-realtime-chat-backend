import {
  BadRequestException,
  ForbiddenException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Room } from './entities/room.entity';
import { Repository, DataSource, In } from 'typeorm';
import { RoomType } from './enum/room-type.enum';
import { User } from 'src/users/entities/user.entity';
import { RoomRole } from 'src/room-users/enum/room-role.enum';
import { RoomUsersService } from 'src/room-users/room-users.service';
import { RoomMemberDto } from 'src/room-users/dto/room-member.dto';
import { FindRoomAdminDto } from './dto/find-room.admin.dto';

@Injectable()
export class RoomService {
  constructor(
    @InjectRepository(Room) private readonly roomRepository: Repository<Room>,
    @Inject(forwardRef(() => RoomUsersService))
    private readonly roomUserService: RoomUsersService,
    private dataSource: DataSource,
  ) {}

  public async create(createRoomDto: CreateRoomDto, user: User): Promise<Room> {
    const { type, name, slug, members = [] } = createRoomDto;

    if (type !== RoomType.PRIVATE && !name) {
      throw new BadRequestException('Name is required for Groups/Channels');
    }

    if (slug) {
      const existing = await this.roomRepository.findOne({ where: { slug } });
      if (existing) throw new ConflictException('Slug already taken');
    }

    let finalMembers: RoomMemberDto[] = [];

    if (type === RoomType.PRIVATE) {
      if (members.length !== 1 || members[0].userId === user.id) {
        throw new BadRequestException('Invalid members for private room');
      }

      await this.roomUserService.checkPrivateExists(user.id, members[0].userId);

      Object.assign(createRoomDto, {
        name: null, 
        slug: null, 
        description: null,
        avatar: null,
      });

      finalMembers = [
        { userId: user.id, role: RoomRole.MEMBER },
        { userId: members[0].userId, role: RoomRole.MEMBER },
      ];
    } else {
      const memberList = members.filter((m) => m.userId !== user.id);
      finalMembers = [
        { userId: user.id, role: RoomRole.OWNER },
        ...memberList.map((m) => ({
          userId: m.userId,
          role: RoomRole.MEMBER,
        })),
      ];
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const room = queryRunner.manager.create(Room, { ...createRoomDto });
      const savedRoom = await queryRunner.manager.save(room);

      await this.roomUserService.bulkAddMembers(
        savedRoom.id,
        finalMembers,
        queryRunner.manager,
      );

      await queryRunner.commitTransaction();
      return savedRoom;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
  public async adminFindAll(
    filters: FindRoomAdminDto,
  ): Promise<[Room[], number]> {
    const query = this.roomRepository.createQueryBuilder('room');

    if (filters.name?.trim()) {
      query.andWhere('room.name ILIKE :name', { name: `%${filters.name}%` });
    }

    if (filters.type !== undefined) {
      query.andWhere('room.type = :type', { type: filters.type });
    }

    query.orderBy('room.createdAt', 'DESC');

    query.skip(filters.offset).take(filters.limit);

    return await query.getManyAndCount();
  }

  public async findOne(id: string): Promise<Room> {
    const room = await this.roomRepository.findOne({ where: { id } });
    if (!room) throw new NotFoundException('Room not found');
    return room;
  }

  public async update(
    id: string,
    updateRoomDto: UpdateRoomDto,
    user: User,
  ): Promise<Room> {
    const canUpdate = await this.roomUserService.isOwnerOrAdmin(id, user.id);
    if (!canUpdate) throw new ForbiddenException('No permission');

    await this.roomRepository.update(id, updateRoomDto);
    return this.findOne(id);
  }

  public async remove(id: string, user: User): Promise<void> {
    const isOwner = await this.roomUserService.hasRole(id, user.id, [
      RoomRole.OWNER,
    ]);
    if (!isOwner) throw new ForbiddenException('Only owner can delete');
    await this.roomRepository.delete(id);
  }
}
