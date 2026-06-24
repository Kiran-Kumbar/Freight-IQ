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
import { User, UserDocument, UserRole } from '../schemas/user.schema';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from './jwt.strategy';

export interface AuthUserResponse {
  _id:      string;
  name:     string;
  email:    string;
  role:     UserRole;
  phone:    string;
  isActive: boolean;
}

export interface AuthResponse {
  token: string;
  user:  AuthUserResponse;
}

@Injectable()
export class AuthService {
  private readonly SALT_ROUNDS = 12;

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  // ── Register ────────────────────────────────────────────────
  async register(dto: RegisterDto): Promise<AuthResponse> {
    // Check uniqueness
    const exists = await this.userModel.findOne({ email: dto.email.toLowerCase() }).lean();
    if (exists) {
      throw new ConflictException('An account with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(dto.password, this.SALT_ROUNDS);

    // Create user
    const user = await this.userModel.create({
      name:     dto.name.trim(),
      email:    dto.email.toLowerCase().trim(),
      password: hashedPassword,
      role:     dto.role ?? UserRole.ADMIN,
      phone:    dto.phone?.trim(),
      isActive: true,
    });

    return this.buildAuthResponse(user);
  }

  // ── Login ───────────────────────────────────────────────────
  async login(dto: LoginDto): Promise<AuthResponse> {
    // Find user — explicitly select password (it is `select: false` in schema)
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

    // Update last login
    user.lastLoginAt = new Date();
    await user.save();

    return this.buildAuthResponse(user);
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
  private buildAuthResponse(user: UserDocument): AuthResponse {
    const payload: JwtPayload = {
      sub:   String(user._id),
      email: user.email,
      role:  user.role,
    };

    return {
      token: this.jwtService.sign(payload),
      user:  this.toUserResponse(user),
    };
  }

  private toUserResponse(user: UserDocument | Record<string, unknown>): AuthUserResponse {
    return {
      _id:      String((user as UserDocument)._id),
      name:     (user as UserDocument).name,
      email:    (user as UserDocument).email,
      role:     (user as UserDocument).role,
      phone:    (user as UserDocument).phone,
      isActive: (user as UserDocument).isActive,
    };
  }
}
