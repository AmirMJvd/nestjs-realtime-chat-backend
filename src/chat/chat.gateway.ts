import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RoomUsersService } from '../room-users/room-users.service';

@WebSocketGateway({ cors: { origin: '*' } })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  private onlineUsers = new Map<string, string>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly roomUsersService: RoomUsersService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.headers.authorization?.split(' ')[1];
      if (!token) return client.disconnect();

      const payload = await this.jwtService.verify(token);
      const user = await this.usersService.findOne(payload.sub);
      if ((!user)|| (!user.id)) return client.disconnect();

      client.data.user = user;
      
      this.onlineUsers.set(user.id, client.id);

      const userRooms = await this.roomUsersService.findUserRoom(user);
      userRooms.forEach((roomUser) => client.join(roomUser.roomId));

      this.broadcastOnlineCount();
      
      console.log(`User connected: ${user.username}. Online count: ${this.onlineUsers.size}`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    if (client.data.user) {
      this.onlineUsers.delete(client.data.user.id);
      
      this.broadcastOnlineCount();
      
      console.log(`User disconnected. Online count: ${this.onlineUsers.size}`);
    }
  }

  private broadcastOnlineCount() {
    this.server.emit('onlineCount', {
      count: this.onlineUsers.size,
      userIds: Array.from(this.onlineUsers.keys()) 
    });
  }


  emitNewMessage(roomId: string, message: any) {
    this.server.to(roomId).emit('newMessage', message);
  }

  emitUpdateMessage(roomId: string, message: any) {
    this.server.to(roomId).emit('messageUpdated', message);
  }

  emitRemoveMessage(roomId: string, messageId: string) {
    this.server.to(roomId).emit('messageRemoved', { id: messageId });
  }
}
