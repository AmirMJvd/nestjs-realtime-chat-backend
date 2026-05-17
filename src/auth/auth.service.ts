import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from 'src/users/entities/user.entity';
import { PasswordService } from 'src/users/password/password.service';
import { UsersService } from 'src/users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UsersService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
  ) {}

  public async login(loginDto: LoginDto): Promise<{ accessToken: string }> {
    const { username, password } = loginDto;

    const user = await this.userService.findUserByUserName(username);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.passwordService.verify(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = await this.generateToken(user);
    return { accessToken: token };
  }

  public async register(
    registerDto: RegisterDto,
  ): Promise<{ accessToken: string }> {
    const existingUser = await this.userService.findUserByUserName(
      registerDto.username,
    );
    if (existingUser) {
      throw new ConflictException('Username is already taken');
    }

    const user = await this.userService.create(registerDto);

    const token = await this.generateToken(user);
    return { accessToken: token };
  }

  private async generateToken(user: Partial<User>): Promise<string> {
    const payload = {
      sub: user.id,
      username: user.username,
      role: user.role,
    };
    return await this.jwtService.signAsync(payload);
  }
}
