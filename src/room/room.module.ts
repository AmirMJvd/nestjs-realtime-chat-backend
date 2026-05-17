import { forwardRef, Module } from '@nestjs/common';
import { RoomService } from './room.service';
import { RoomController } from './room.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Room } from './entities/room.entity';
import { RoomUsersModule } from 'src/room-users/room-users.module';

@Module({
  imports: [TypeOrmModule.forFeature([Room]), forwardRef(() => RoomUsersModule), ],
  controllers: [RoomController],
  providers: [RoomService],
  exports: [RoomService],
})
export class RoomModule {}
