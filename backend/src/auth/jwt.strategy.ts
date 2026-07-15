import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Request } from 'express';
import Redis from 'ioredis';
import { User, UserDocument } from '../schemas/user.schema';

export interface JwtPayload {
  sub:   string;     // MongoDB ObjectId as string
  email: string;
  role:  string;
  jti:   string;
  iat?:  number;
  exp?:  number;
}

export interface AuthenticatedUser {
  _id:      string;
  email:    string;
  role:     string;
  name:     string;
  isActive: boolean;
}

const cookieExtractor = (req: Request): string | null => {
  let token = null;
  if (req && req.cookies) {
    token = req.cookies['fiq_access_token'];
  }
  // Fallback to Authorization header for non-browser clients (like Swagger)
  if (!token && req.headers.authorization) {
    const authHeader = req.headers.authorization;
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
  }
  return token;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  private redisClient: Redis;

  constructor(
    private configService: ConfigService,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {
    super({
      jwtFromRequest: cookieExtractor,
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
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
      // Suppress connection errors
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const cacheKey = `user:${payload.sub}`;
    
    // Check Redis cache first to prevent Mongo hit on every request
    try {
      const cachedUser = await this.redisClient.get(cacheKey);
      if (cachedUser) {
        const parsed = JSON.parse(cachedUser);
        if (!parsed.isActive) {
          throw new UnauthorizedException('User inactive');
        }
        return parsed;
      }
    } catch (e) {
      // Fallback: Check in-memory if Redis is offline
      const cachedUser = (global as any).__fallbackRedis?.get(cacheKey);
      if (cachedUser) {
        const parsed = JSON.parse(cachedUser);
        if (!parsed.isActive) {
          throw new UnauthorizedException('User inactive');
        }
        return parsed;
      }
    }

    // Not in cache, query MongoDB
    const user = await this.userModel
      .findById(payload.sub)
      .select('-password')
      .lean()
      .exec();

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    const authUser: AuthenticatedUser = {
      _id:      String(user._id),
      email:    user.email,
      role:     user.role,
      name:     user.name,
      isActive: user.isActive,
    };

    // Cache the user payload for 60 seconds
    try {
      await this.redisClient.setex(cacheKey, 60, JSON.stringify(authUser));
    } catch (e) {
      (global as any).__fallbackRedis = (global as any).__fallbackRedis || new Map();
      (global as any).__fallbackRedis.set(cacheKey, JSON.stringify(authUser));
    }

    return authUser;
  }
}
