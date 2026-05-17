import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { RoomType } from '../enum/room-type.enum';
import { RoomUser } from 'src/room-users/entities/room-user.entity';
import { Message } from 'src/message/entities/message.entity';
import { User } from 'src/users/entities/user.entity';

@Entity()
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  name!: string;

  @Column({ type: 'varchar', length: 50, unique: true, nullable: true })
  slug!: string;

  @Column({ type: 'text', nullable: true })
  description!: string;

  @Column({ type: 'varchar', nullable: true })
  avatar!: string;

  @Column({ type: 'enum', enum: RoomType })
  type!: RoomType;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt!: Date;

  @OneToMany(() => RoomUser, (roomUser) => roomUser.room)
  roomUsers!: RoomUser[];

  @OneToMany(() => Message, (message) => message.room)
  messages!: Message[];
}
