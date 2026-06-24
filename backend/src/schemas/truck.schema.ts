import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum TruckStatus {
  AVAILABLE   = 'AVAILABLE',
  IN_USE      = 'IN_USE',
  MAINTENANCE = 'MAINTENANCE',
  RETIRED     = 'RETIRED',
}

export class GeoPoint {
  @Prop({ required: true })
  lat: number;

  @Prop({ required: true })
  lng: number;

  @Prop()
  address?: string;

  @Prop({ default: Date.now })
  updatedAt?: Date;
}

export type TruckDocument = HydratedDocument<Truck>;

@Schema({ timestamps: true, collection: 'trucks' })
export class Truck {
  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  registrationNumber: string;        // e.g. MH12AB1234

  @Prop({ required: true, trim: true })
  make: string;                      // e.g. TATA, Ashok Leyland

  @Prop({ required: true, trim: true })
  model: string;                     // e.g. LPS 4018

  @Prop({ required: true, min: 0 })
  capacityTons: number;

  @Prop({ required: true, enum: TruckStatus, default: TruckStatus.AVAILABLE })
  status: TruckStatus;

  @Prop({ type: GeoPoint, default: null })
  currentLocation: GeoPoint;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  assignedDriver: Types.ObjectId;

  @Prop({ trim: true })
  vehicleType: string;               // e.g. Flatbed, Tanker, Container

  @Prop()
  insuranceExpiry: Date;

  @Prop()
  fitnessExpiry: Date;

  @Prop()
  permitExpiry: Date;

  @Prop({ default: 0 })
  totalKmRun: number;

  @Prop({ trim: true })
  notes: string;

  createdAt: Date;
  updatedAt: Date;
}

export const TruckSchema = SchemaFactory.createForClass(Truck);

TruckSchema.index({ registrationNumber: 1 });
TruckSchema.index({ status: 1 });
TruckSchema.index({ assignedDriver: 1 });
