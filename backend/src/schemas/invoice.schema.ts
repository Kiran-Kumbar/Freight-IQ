import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { randomBytes } from 'crypto';

// ── Sub-documents ─────────────────────────────────────────────

export class InvoiceLineItem {
  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ required: true, min: 0 })
  quantity: number;

  @Prop({ required: true, min: 0 })
  unitPrice: number;

  @Prop({ required: true, min: 0 })
  amount: number;              // quantity × unitPrice
}

// ── Status enum ───────────────────────────────────────────────

export enum InvoiceStatus {
  DRAFT     = 'DRAFT',
  SENT      = 'SENT',
  PENDING   = 'PENDING',
  PAID      = 'PAID',
  OVERDUE   = 'OVERDUE',
  CANCELLED = 'CANCELLED',
}

export enum PaymentMode {
  CASH   = 'CASH',
  NEFT   = 'NEFT',
  RTGS   = 'RTGS',
  UPI    = 'UPI',
  CHEQUE = 'CHEQUE',
}

// ── Main document ─────────────────────────────────────────────

export type InvoiceDocument = HydratedDocument<Invoice>;

@Schema({ timestamps: true, collection: 'invoices' })
export class Invoice {
  @Prop({
    required: true,
    unique: true,
    default: () => `INV-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString('hex').toUpperCase()}`,
    trim: true,
  })
  invoiceNumber: string;

  @Prop({ type: Types.ObjectId, ref: 'Shipment', required: true })
  shipment: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Customer', required: true })
  customer: Types.ObjectId;

  @Prop({ type: [InvoiceLineItem], default: [] })
  items: InvoiceLineItem[];

  @Prop({ required: true, min: 0 })
  subtotal: number;

  @Prop({ required: true, min: 0, default: 0 })
  gstRate: number;             // e.g. 18 for 18%

  @Prop({ required: true, min: 0, default: 0 })
  gstAmount: number;           // calculated from subtotal × gstRate / 100

  @Prop({ min: 0, default: 0 })
  discount: number;

  @Prop({ required: true, min: 0 })
  total: number;               // subtotal + gstAmount - discount

  @Prop({
    required: true,
    enum: InvoiceStatus,
    default: InvoiceStatus.DRAFT,
  })
  status: InvoiceStatus;

  @Prop({ default: null })
  dueDate: Date;

  @Prop({ default: null })
  paidAt: Date;

  @Prop({ enum: PaymentMode, default: null })
  paymentMode: PaymentMode;

  @Prop({ trim: true })
  paymentReference: string;    // UTR / cheque number

  @Prop({ trim: true })
  notes: string;

  @Prop({ default: null })
  pdfUrl: string;              // Cloudinary URL of generated PDF

  createdAt: Date;
  updatedAt: Date;
}

export const InvoiceSchema = SchemaFactory.createForClass(Invoice);

InvoiceSchema.index({ invoiceNumber: 1 });
InvoiceSchema.index({ customer: 1, status: 1 });
InvoiceSchema.index({ shipment: 1 }, { unique: true });
InvoiceSchema.index({ status: 1, dueDate: 1 });
InvoiceSchema.index({ createdAt: -1 });
