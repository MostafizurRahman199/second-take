import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { Repository } from 'typeorm';
import { User, UserStatus } from './entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { LogsService } from '../logs/logs.service';
import type { AuthUserPayload } from './auth.guard';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly configService: ConfigService,
    private readonly logsService: LogsService,
  ) {}

  async onModuleInit() {
    const existingAdmin = await this.userRepo.findOne({
      where: { username: 'admin' },
    });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash('admin', 10);
      await this.userRepo.save(
        this.userRepo.create({
          username: 'admin',
          fullName: 'Administrator',
          passwordHash,
          role: 'admin',
          status: 'active',
        }),
      );
    }
  }

  private sanitizeUser(user: User) {
    const { passwordHash: _, ...rest } = user;
    return rest;
  }

  async register(dto: RegisterDto) {
    const username = dto.username.trim().toLowerCase();
    const existing = await this.userRepo.findOne({ where: { username } });
    if (existing) {
      throw new ConflictException(`Username "${username}" is already taken`);
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.userRepo.save(
      this.userRepo.create({
        username,
        fullName: dto.fullName.trim(),
        passwordHash,
        role: 'editor',
        status: 'pending',
      }),
    );

    await this.logsService.record({
      userId: user.id,
      username: user.username,
      userRole: user.role,
      action: 'REGISTER_ACCOUNT',
      entityType: 'user',
      entityLabel: user.username,
      details: 'New editor account registered (pending admin approval)',
    });

    return {
      message: 'Account created. Please wait for an administrator to approve your account.',
      user: this.sanitizeUser(user),
    };
  }

  async login(dto: LoginDto) {
    const username = dto.username.trim().toLowerCase();
    const user = await this.userRepo.findOne({ where: { username } });
    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid username or password');
    }

    if (user.status === 'pending') {
      throw new ForbiddenException(
        'Your account is pending admin approval. Please contact the administrator.',
      );
    }

    if (user.status === 'disabled') {
      throw new ForbiddenException('Your account has been disabled by an administrator.');
    }

    const payload: AuthUserPayload = {
      sub: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
    };

    const secret =
      this.configService.get<string>('JWT_SECRET') ||
      'second-take-editorial-secret-key';
    const accessToken = jwt.sign(payload, secret, { expiresIn: '7d' });

    await this.logsService.record({
      userId: user.id,
      username: user.username,
      userRole: user.role,
      action: 'LOGIN',
      entityType: 'auth',
      entityLabel: user.username,
      details: 'Signed in to Editorial CMS',
    });

    return {
      accessToken,
      user: this.sanitizeUser(user),
    };
  }

  async getProfile(userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.sanitizeUser(user);
  }

  async listUsers() {
    const users = await this.userRepo.find({ order: { createdAt: 'DESC' } });
    return users.map((u) => this.sanitizeUser(u));
  }

  async updateUserStatus(id: string, status: UserStatus, actor: AuthUserPayload) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User "${id}" not found`);
    }
    if (user.username === 'admin' && status !== 'active') {
      throw new ForbiddenException('Cannot deactivate the primary admin account');
    }

    user.status = status;
    const saved = await this.userRepo.save(user);

    await this.logsService.record({
      userId: actor.sub,
      username: actor.username,
      userRole: actor.role,
      action: status === 'active' ? 'APPROVE_USER' : 'UPDATE_USER_STATUS',
      entityType: 'user',
      entityLabel: user.username,
      details: `Set account status to "${status}"`,
    });

    return this.sanitizeUser(saved);
  }
}

