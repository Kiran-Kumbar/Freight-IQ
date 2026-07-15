import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import Redis from 'ioredis';
import { ConfigService } from '@nestjs/config';
import { User, UserDocument, UserRole } from '../schemas/user.schema';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

export interface AuthUserResponse {
  _id:      string;
  name:     string;
  email:    string;
  role:     UserRole;
  phone:    string;
  isActive: boolean;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user:  AuthUserResponse;
}

@Injectable()
export class AuthService {
  private readonly SALT_ROUNDS = 12;
  private redisClient: Redis;

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    const redisUrl = this.configService.get<string>('REDIS_URL') || 'redis://localhost:6379';
    this.redisClient = new Redis(redisUrl, {
      enableOfflineQueue: false,
      maxRetriesPerRequest: 1,
      retryStrategy(times) {
        if (times > 3) return null;
        return Math.min(times * 50, 2000);
      }
    });

    this.redisClient.on('error', () => {
      // Suppress connection errors (we handle fallback below)
    });
  }

  // ── Register ────────────────────────────────────────────────
  async register(dto: RegisterDto): Promise<AuthResponse> {
    const exists = await this.userModel.findOne({ email: dto.email.toLowerCase() }).lean();
    if (exists) {
      throw new ConflictException('An account with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, this.SALT_ROUNDS);

    const user = await this.userModel.create({
      name:     dto.name.trim(),
      email:    dto.email.toLowerCase().trim(),
      password: hashedPassword,
      role:     dto.role ?? UserRole.ADMIN,
      phone:    dto.phone?.trim(),
      isActive: true,
    });

    return this.issueTokens(user);
  }

  // ── Login ───────────────────────────────────────────────────
  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.userModel
      .findOne({ email: dto.email.toLowerCase() })
      .select('+password')
      .exec();

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Your account has been deactivated. Please contact support.');
    }

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    user.lastLoginAt = new Date();
    await user.save();

    return this.issueTokens(user);
  }

  // ── Refresh Token ───────────────────────────────────────────
  async refresh(refreshToken: string): Promise<AuthResponse> {
    try {
      // Verify token signature and expiration
      const payload = this.jwtService.verify(refreshToken);
      const jti = payload.jti;
      const userId = payload.sub;

      // Check Redis for active session
      let storedUserId: string | null = null;
      try {
        storedUserId = await this.redisClient.get(`refresh:${jti}`);
      } catch (error) {
        // Fallback
        storedUserId = (global as any).__fallbackRedis?.get(`refresh:${jti}`) || null;
      }
      
      if (!storedUserId || storedUserId !== userId) {
        throw new UnauthorizedException('Invalid or revoked refresh token');
      }

      // Rotate token: delete old one
      try {
        await this.redisClient.del(`refresh:${jti}`);
      } catch (error) {
        (global as any).__fallbackRedis?.delete(`refresh:${jti}`);
      }

      // Re-fetch user to ensure still active
      const user = await this.userModel.findById(userId).exec();
      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      return this.issueTokens(user);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  // ── Logout ──────────────────────────────────────────────────
  async logout(refreshToken: string): Promise<void> {
    try {
      const payload = this.jwtService.verify(refreshToken, { ignoreExpiration: true });
      if (payload && payload.jti) {
        try {
          await this.redisClient.del(`refresh:${payload.jti}`);
        } catch (error) {
          (global as any).__fallbackRedis?.delete(`refresh:${payload.jti}`);
        }
      }
    } catch (e) {
      // Ignore verification errors during logout
    }
  }

  // ── Get Current User ─────────────────────────────────────────
  async getMe(userId: string): Promise<AuthUserResponse> {
    const user = await this.userModel
      .findById(userId)
      .select('-password')
      .lean()
      .exec();

    if (!user) throw new NotFoundException('User not found');

    return this.toUserResponse(user as UserDocument);
  }

  // ── Private Helpers ─────────────────────────────────────────
  private async issueTokens(user: UserDocument): Promise<AuthResponse> {
    const accessJti = randomUUID();
    const refreshJti = randomUUID();

    const accessToken = this.jwtService.sign(
      { sub: String(user._id), email: user.email, role: user.role, jti: accessJti },
      { expiresIn: '15m' }
    );

    const refreshToken = this.jwtService.sign(
      { sub: String(user._id), jti: refreshJti },
      { expiresIn: '30d' }
    );

    // 30 days = 2592000 seconds
    try {
      await this.redisClient.setex(`refresh:${refreshJti}`, 2592000, String(user._id));
    } catch (error) {
      // In-memory fallback for local dev without Redis
      (global as any).__fallbackRedis = (global as any).__fallbackRedis || new Map();
      (global as any).__fallbackRedis.set(`refresh:${refreshJti}`, String(user._id));
    }

    return {
      accessToken,
      refreshToken,
      user:  this.toUserResponse(user),
    };
  }

  private toUserResponse(user: UserDocument | Record<string, unknown>): AuthUserResponse {
    return {
      _id:      String((user as UserDocument)._id),
      name:     (user as UserDocument).name,
      email:    (user as UserDocument).email,
      role:     (user as UserDocument).role as UserRole,
      phone:    (user as UserDocument).phone as string,
      isActive: (user as UserDocument).isActive as boolean,
    };
  }
}
