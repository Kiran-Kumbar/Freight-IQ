import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN       = 'ADMIN',
  DISPATCHER  = 'DISPATCHER',
  DRIVER      = 'DRIVER',
  CUSTOMER    = 'CUSTOMER',
}

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, select: false })
  password: string;

  @Prop({ required: true, enum: UserRole, default: UserRole.CUSTOMER })
  role: UserRole;

  @Prop({ trim: true })
  phone: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: null })
  avatarUrl: string;

  @Prop({ default: null })
  lastLoginAt: Date;

  // Timestamps added by { timestamps: true }
  createdAt: Date;
  updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Index for fast lookups
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
