import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { GeoPoint } from './truck.schema';

export type DriverDocument = HydratedDocument<Driver>;

@Schema({ timestamps: true, collection: 'drivers' })
export class Driver {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  user: Types.ObjectId;

  @Prop({ required: true, unique: true, trim: true })
  licenseNumber: string;

  @Prop({ required: true })
  licenseExpiry: Date;

  @Prop({ required: true, min: 0 })
  experienceYears: number;

  @Prop({ default: 0, min: 0 })
  totalTrips: number;

  @Prop({ default: 0, min: 0, max: 5 })
  rating: number;

  @Prop({ default: 0 })
  ratingCount: number;

  @Prop({ default: true })
  isAvailable: boolean;

  @Prop({ type: GeoPoint, default: null })
  currentLocation: GeoPoint;

  @Prop({ select: false })
  aadharNumber: string;

  @Prop({ select: false })
  panNumber: string;

  @Prop({ default: [] })
  vehicleTypesCertified: string[];   // e.g. ['HMV', 'LMV', 'Tanker']

  @Prop({ default: null })
  emergencyContact: string;

  @Prop({ default: null, select: false })
  bankAccountNumber: string;

  @Prop({ default: null, select: false })
  ifscCode: string;

  createdAt: Date;
  updatedAt: Date;
}

export const DriverSchema = SchemaFactory.createForClass(Driver);

DriverSchema.index({ user: 1 });
DriverSchema.index({ isAvailable: 1 });
DriverSchema.index({ licenseNumber: 1 });
