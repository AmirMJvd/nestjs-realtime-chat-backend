import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class WsJwtGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private userService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const client: Socket = context.switchToWs().getClient();
      
      const authToken = client.handshake.headers.authorization?.split(' ')[1] || 
                        client.handshake.query?.token as string;

      if (!authToken) {
        throw new WsException('Unauthorized: No token provided');
      }

      const payload = this.jwtService.verify(authToken);
      
      const user = await this.userService.findOne(payload.sub); 
      
      if (!user) {
        throw new WsException('Unauthorized: User not found');
      }

      client.data.user = user;

      return true;
    } catch (err) {
      throw new WsException('Unauthorized');
    }
  }
}
