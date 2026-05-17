import {
  Injectable,
  Inject,
  forwardRef,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, EntityManager } from 'typeorm';
import { RoomUser } from './entities/room-user.entity';
import { RoomRole } from './enum/room-role.enum';
import { RoomService } from 'src/room/room.service';
import { RoomType } from 'src/room/enum/room-type.enum';
import { CreateRoomUserDto } from './dto/create-room-user.dto';
import { User } from 'src/users/entities/user.entity';

@Injectable()
export class RoomUsersService {
  constructor(
    @InjectRepository(RoomUser)
    private readonly roomUserRepository: Repository<RoomUser>,
    @Inject(forwardRef(() => RoomService))
    private readonly roomService: RoomService,
  ) {}

  public async bulkAddMembers(
    roomId: string,
    members: any[],
    manager?: EntityManager,
  ) {
    const repo = manager
      ? manager.getRepository(RoomUser)
      : this.roomUserRepository;

    const roomUsers = members.map((m) =>
      repo.create({
        roomId,
        userId: m.userId,
        role: m.role,
      }),
    );

    return await repo.save(roomUsers);
  }

  public async hasRole(
    roomId: string,
    userId: string,
    roles: RoomRole[],
  ): Promise<boolean> {
    const exists = await this.roomUserRepository.findOne({
      where: {
        roomId,
        userId,
        role: In(roles),
      },
    });
    return !!exists;
  }

  public async isOwnerOrAdmin(
    roomId: string,
    userId: string,
  ): Promise<boolean> {
    return this.hasRole(roomId, userId, [RoomRole.OWNER, RoomRole.ADMIN]);
  }

  public async isOwner(roomId: string, userId: string): Promise<boolean> {
    return this.hasRole(roomId, userId, [RoomRole.OWNER]);
  }

  public async checkPrivateExists(
    currentUserId: string,
    targetUserId: string,
  ): Promise<void> {
    const existingRoom = await this.roomUserRepository
      .createQueryBuilder('ru1')
      .select('ru1.roomId')
      .innerJoin('room', 'r', 'r.id = ru1.roomId')
      .innerJoin('room_user', 'ru2', 'ru1.roomId = ru2.roomId')
      .where('r.type = :type', { type: RoomType.PRIVATE })
      .andWhere('ru1.userId = :currentUserId', { currentUserId })
      .andWhere('ru2.userId = :targetUserId', { targetUserId })
      .getRawOne();

    if (existingRoom) {
      throw new ConflictException(
        'A private chat already exists between these users',
      );
    }
  }

  public async addMember(
    createRoomUserDto: CreateRoomUserDto,
    currentUser: User,
  ) {
    const { roomId, users } = createRoomUserDto;

    const room = await this.roomService.findOne(roomId);

    if (room.type === RoomType.PRIVATE) {
      throw new BadRequestException('Cannot add members to a private room.');
    }

    const canAdd = await this.isOwnerOrAdmin(roomId, currentUser.id);
    if (!canAdd) {
      throw new ForbiddenException(
        'You do not have permission to add members to this room.',
      );
    }

    for (const u of users) {
      const exists = await this.roomUserRepository.findOne({
        where: { roomId, userId: u.userId },
      });
      if (exists) {
        throw new ConflictException(
          `User with ID ${u.userId} is already a member of this room.`,
        );
      }
    }

    return await this.bulkAddMembers(roomId, users);
  }

  public async removeMember(
    roomId: string,
    targetUserId: string,
    currentUser: User,
  ) {
    const room = await this.roomService.findOne(roomId);

    if (room.type === RoomType.PRIVATE) {
      throw new BadRequestException(
        'Cannot remove members from a private room.',
      );
    }

    const targetMember = await this.roomUserRepository.findOne({
      where: { roomId, userId: targetUserId },
    });
    if (!targetMember) {
      throw new BadRequestException(
        'The target user was not found in this room.',
      );
    }

    if (currentUser.id !== targetUserId) {
      const requesterRole = await this.roomUserRepository.findOne({
        where: { roomId, userId: currentUser.id },
      });

      if (
        !requesterRole ||
        ![RoomRole.OWNER, RoomRole.ADMIN].includes(requesterRole.role)
      ) {
        throw new ForbiddenException(
          'You do not have permission to remove members.',
        );
      }

      if (targetMember.role === RoomRole.OWNER) {
        throw new ForbiddenException('The room owner cannot be removed.');
      }
    }

    return await this.roomUserRepository.remove(targetMember);
  }

  public async updateRole(
    roomId: string,
    targetUserId: string,
    newRole: RoomRole,
    currentUser: User,
  ) {
    const room = await this.roomService.findOne(roomId);
    if (room.type === RoomType.PRIVATE) {
      throw new BadRequestException(
        'Role updates are not allowed in private rooms.',
      );
    }

    const isOwner = await this.isOwner(roomId, currentUser.id);
    if (!isOwner) {
      throw new ForbiddenException(
        'Only the room owner can update member roles.',
      );
    }

    const targetMember = await this.roomUserRepository.findOne({
      where: { roomId, userId: targetUserId },
    });
    if (!targetMember) {
      throw new BadRequestException('The member was not found in this room.');
    }

    targetMember.role = newRole;
    return await this.roomUserRepository.save(targetMember);
  }

  public async getRoomMembers(roomId: string) {
    await this.roomService.findOne(roomId);

    return await this.roomUserRepository.find({
      where: { roomId },
      relations: ['user'],
      order: {
        role: 'ASC',
      },
    });
  }

  public async findUserRoom(user: Partial<User>) {
    return await this.roomUserRepository.find({ where: { userId: user.id } });
  }
}
