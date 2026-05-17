import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from '../enum/user-role.enum';
import { RoomUser } from 'src/room-users/entities/room-user.entity';
import { Message } from 'src/message/entities/message.entity';
import { Room } from 'src/room/entities/room.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: '100', nullable: false, unique: true })
  username!: string;

  @Column({ type: 'varchar', length: '255', nullable: false })
  password!: string;

  @Column({ type: 'varchar', length: '30', nullable: false })
  name!: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role!: UserRole;

  @Column({ type: 'varchar', length: 150, nullable: true })
  bio?: string;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt!: Date;

  @DeleteDateColumn({ type: 'timestamp with time zone', nullable: true })
  deletedAt?: Date;

  @OneToMany(() => RoomUser, (roomUser) => roomUser.user)
  roomUsers!: RoomUser[];

  @OneToMany(() => Message, (message) => message.user)
  messages!: Message[];
}
