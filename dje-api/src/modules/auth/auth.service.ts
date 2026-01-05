import {
  Injectable,
  UnauthorizedException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { AuthLog, AuthLogAction } from '../../entities/auth-log,entity';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(AuthLog)
    private authLogRepository: Repository<AuthLog>,
    private jwtService: JwtService,
    @Inject(forwardRef(() => UsersService))
    private usersService: UsersService,
  ) {}

  async login(
    email: string,
    password: string,
    ipAddress?: string,
    userAgent?: string,
  ) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      await this.registerLoginAttempt(null, email, ipAddress, userAgent);
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.validatePassword(password, user.password);
    if (!isPasswordValid) {
      await this.registerLoginAttempt(user.id, email, ipAddress, userAgent);
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const access_token = this.jwtService.sign(payload);

    await this.registerLoginSuccess(user.id, ipAddress, userAgent);

    return {
      access_token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async logout(userId: number, ipAddress?: string, userAgent?: string) {
    await this.registerLogout(userId, ipAddress, userAgent);
    return { message: 'Logout successful' };
  }

  async validatePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  private async registerLoginAttempt(
    userId: number | null,
    email: string,
    ipAddress?: string,
    userAgent?: string,
  ) {
    const authLog = this.authLogRepository.create({
      userId: userId,
      action: AuthLogAction.LOGIN_ATTEMPT,
      ipAddress,
      userAgent,
    });
    await this.authLogRepository.save(authLog);
  }

  private async registerLoginSuccess(
    userId: number,
    ipAddress?: string,
    userAgent?: string,
  ) {
    const authLog = this.authLogRepository.create({
      userId,
      action: AuthLogAction.LOGIN_SUCCESS,
      ipAddress,
      userAgent,
    });
    await this.authLogRepository.save(authLog);
  }

  private async registerLogout(
    userId: number,
    ipAddress?: string,
    userAgent?: string,
  ) {
    const authLog = this.authLogRepository.create({
      userId,
      action: AuthLogAction.LOGOUT,
      ipAddress,
      userAgent,
    });
    await this.authLogRepository.save(authLog);
  }
}

