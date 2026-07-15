import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { randomUUID, randomBytes } from 'crypto';

// ── Sub-documents ─────────────────────────────────────────────

export class ShipmentLocation {
  @Prop({ required: true, trim: true })
  address: string;

  @Prop({ required: true })
  lat: number;

  @Prop({ required: true })
  lng: number;

  @Prop({ trim: true })
  city: string;

  @Prop({ trim: true })
  state: string;

  @Prop({ trim: true })
  pincode: string;
}

export class CargoDetails {
  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ required: true, min: 0 })
  weight: number;           // in kg

  @Prop({ min: 0 })
  volume: number;           // in cubic metres

  @Prop({ trim: true })
  packagingType: string;    // e.g. Loose, Palletized, Containerised

  @Prop({ default: false })
  isHazardous: boolean;

  @Prop({ default: false })
  requiresRefrigeration: boolean;
}

export class TimelineEvent {
  @Prop({ required: true, trim: true })
  status: string;

  @Prop({ required: true, default: Date.now })
  timestamp: Date;

  @Prop({ trim: true })
  note: string;

  @Prop({ trim: true })
  location: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  updatedBy: Types.ObjectId;
}

// ── Status enum ───────────────────────────────────────────────

export enum ShipmentStatus {
  PENDING_ASSIGNMENT = 'PENDING_ASSIGNMENT',
  ASSIGNED           = 'ASSIGNED',
  ACCEPTED           = 'ACCEPTED',
  AT_PICKUP          = 'AT_PICKUP',
  LOADED             = 'LOADED',
  IN_TRANSIT         = 'IN_TRANSIT',
  AT_DESTINATION     = 'AT_DESTINATION',
  DELIVERED          = 'DELIVERED',
  INVOICED           = 'INVOICED',
  PAID               = 'PAID',
}

// ── Main document ─────────────────────────────────────────────

export type ShipmentDocument = HydratedDocument<Shipment>;

@Schema({ timestamps: true, collection: 'shipments' })
export class Shipment {
  @Prop({
    required: true,
    unique: true,
    default: () => `SHP-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString('hex').toUpperCase()}`,
    trim: true,
  })
  shipmentNumber: string;

  @Prop({ type: Types.ObjectId, ref: 'Customer', required: true })
  customer: Types.ObjectId;

  @Prop({ type: ShipmentLocation, required: true })
  origin: ShipmentLocation;

  @Prop({ type: ShipmentLocation, required: true })
  destination: ShipmentLocation;

  @Prop({ type: CargoDetails, required: true })
  cargo: CargoDetails;

  @Prop({
    required: true,
    enum: ShipmentStatus,
    default: ShipmentStatus.PENDING_ASSIGNMENT,
  })
  status: ShipmentStatus;

  @Prop({ type: Types.ObjectId, ref: 'Truck', default: null })
  assignedTruck: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Driver', default: null })
  assignedDriver: Types.ObjectId;

  @Prop({ default: null })
  estimatedDelivery: Date;

  @Prop({ default: null })
  actualDelivery: Date;

  @Prop({ required: true, min: 0 })
  freightRate: number;              // base freight in ₹

  @Prop({ default: 0, min: 0 })
  extraCharges: number;             // additional charges

  @Prop({ type: [TimelineEvent], default: [] })
  timeline: TimelineEvent[];

  @Prop({ default: null })
  podImage: string;                 // Cloudinary URL of Proof-of-Delivery

  @Prop({
    unique: true,
    default: () => `TRK-${randomUUID()}`,
  })
  trackingToken: string;            // public-facing token for customer tracking

  @Prop({ trim: true })
  specialInstructions: string;

  @Prop({ default: 0 })
  distanceKm: number;

  createdAt: Date;
  updatedAt: Date;
}

export const ShipmentSchema = SchemaFactory.createForClass(Shipment);

// Compound indexes for common queries
ShipmentSchema.index({ shipmentNumber: 1 });
ShipmentSchema.index({ customer: 1, status: 1 });
ShipmentSchema.index({ assignedDriver: 1, status: 1 });
ShipmentSchema.index({ assignedTruck: 1 });
ShipmentSchema.index({ trackingToken: 1 });
ShipmentSchema.index({ createdAt: -1 });
ShipmentSchema.index({ status: 1, createdAt: -1 });
