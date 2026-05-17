import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Room } from 'src/room/entities/room.entity';
import { User } from 'src/users/entities/user.entity';
import { RoomRole } from '../enum/room-role.enum';

@Entity()
@Unique(['userId', 'roomId'])
@Index(['userId', 'roomId'])
export class RoomUser {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, (user) => user.roomUsers)
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column()
  userId!: string;

  @ManyToOne(() => Room, (room) => room.roomUsers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'roomId' })
  room!: Room;

  @Column()
  roomId!: string;

  @Column({
    type: 'enum',
    enum: RoomRole,
    default: RoomRole.MEMBER,
  })
  role!: RoomRole;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt!: Date;
}
