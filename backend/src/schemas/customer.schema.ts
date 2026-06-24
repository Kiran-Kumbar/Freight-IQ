import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CustomerDocument = HydratedDocument<Customer>;

@Schema({ timestamps: true, collection: 'customers' })
export class Customer {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, trim: true })
  phone: string;

  @Prop({ trim: true })
  altPhone: string;

  @Prop({ trim: true })
  company: string;

  @Prop({ trim: true })
  gstNumber: string;

  @Prop({ trim: true })
  address: string;

  @Prop({ trim: true })
  city: string;

  @Prop({ trim: true })
  state: string;

  @Prop({ trim: true })
  pincode: string;

  @Prop({ default: 0, min: 0 })
  totalShipments: number;

  @Prop({ default: 0, min: 0 })
  totalSpend: number;                // in rupees

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ trim: true })
  notes: string;

  createdAt: Date;
  updatedAt: Date;
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);

CustomerSchema.index({ email: 1 });
CustomerSchema.index({ phone: 1 });
CustomerSchema.index({ company: 1 });
CustomerSchema.index({ gstNumber: 1 }, { sparse: true });
