import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Invoice, InvoiceDocument, InvoiceStatus, InvoiceLineItem } from '../schemas/invoice.schema';
import { Shipment, ShipmentDocument, ShipmentStatus } from '../schemas/shipment.schema';
import * as PDFDocument from 'pdfkit';
import { Cron, CronExpression } from '@nestjs/schedule';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class InvoicesService {
  constructor(
    @InjectModel(Invoice.name) private invoiceModel: Model<InvoiceDocument>,
    @InjectModel(Shipment.name) private shipmentModel: Model<ShipmentDocument>,
  ) {}

  async generateFromShipment(shipmentId: string): Promise<Invoice> {
    const shipment = await this.shipmentModel.findById(shipmentId);
    if (!shipment) {
      throw new NotFoundException(`Shipment ${shipmentId} not found`);
    }

    // Check if invoice already exists
    const existing = await this.invoiceModel.findOne({ shipment: shipment._id });
    if (existing) {
      return existing;
    }

    const subtotal = shipment.freightRate + (shipment.extraCharges || 0);
    const gstRate = 18;
    const gstAmount = (subtotal * gstRate) / 100;
    const total = subtotal + gstAmount;

    const items: InvoiceLineItem[] = [
      {
        description: `Freight Charges (${shipment.origin.city} to ${shipment.destination.city})`,
        quantity: 1,
        unitPrice: shipment.freightRate,
        amount: shipment.freightRate,
      }
    ];

    if (shipment.extraCharges > 0) {
      items.push({
        description: 'Toll/Extra Charges',
        quantity: 1,
        unitPrice: shipment.extraCharges,
        amount: shipment.extraCharges,
      });
    }

    const invoice = new this.invoiceModel({
      shipment: shipment._id,
      customer: shipment.customer,
      items,
      subtotal,
      gstRate,
      gstAmount,
      total,
      status: InvoiceStatus.PENDING,
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days
    });

    let savedInvoice: InvoiceDocument;
    try {
      savedInvoice = await invoice.save();
    } catch (error: any) {
      if (error.code === 11000) {
        const existingInvoice = await this.invoiceModel.findOne({ shipment: shipment._id });
        if (existingInvoice) return existingInvoice;
      }
      throw error;
    }

    shipment.status = ShipmentStatus.INVOICED;
    shipment.timeline.push({
      status: 'INVOICED',
      timestamp: new Date(),
      note: 'Invoice generated',
      updatedBy: undefined,
      location: ''
    } as any);
    await shipment.save();

    return savedInvoice;
  }

  async findAll(query: any): Promise<Invoice[]> {
    const filter: any = {};
    if (query.status) {
      filter.status = query.status;
    }
    return this.invoiceModel
      .find(filter)
      .populate('customer', 'name company')
      .populate('shipment', 'shipmentNumber origin destination')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<Invoice> {
    const invoice = await this.invoiceModel
      .findById(id)
      .populate('customer', 'name company email phone')
      .populate('shipment', 'shipmentNumber origin destination cargo')
      .exec();
    if (!invoice) {
      throw new NotFoundException(`Invoice ${id} not found`);
    }
    return invoice;
  }

  async markAsPaid(id: string): Promise<Invoice> {
    const invoice = await this.invoiceModel.findByIdAndUpdate(
      id,
      { status: InvoiceStatus.PAID, paidAt: new Date() },
      { new: true }
    );
    if (!invoice) {
      throw new NotFoundException(`Invoice ${id} not found`);
    }
    return invoice;
  }

  async generatePdf(id: string): Promise<Buffer> {
    const invoice = await this.findOne(id) as any;
    
    if (invoice.pdfUrl && fs.existsSync(invoice.pdfUrl)) {
      return fs.readFileSync(invoice.pdfUrl);
    }
    
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50 });
        const buffers: Buffer[] = [];
        
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', async () => {
          const finalBuffer = Buffer.concat(buffers);
          try {
            const uploadsDir = path.join(process.cwd(), 'uploads');
            if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
            const filePath = path.join(uploadsDir, `invoice-${invoice._id}.pdf`);
            fs.writeFileSync(filePath, finalBuffer);
            await this.invoiceModel.findByIdAndUpdate(invoice._id, { pdfUrl: filePath });
          } catch(e) {
            Logger.error('Failed to cache PDF:', e);
          }
          resolve(finalBuffer);
        });

        // Header
        doc.fillColor('#14213D').fontSize(24).text('FreightIQ', 50, 50);
        doc.fontSize(10).fillColor('#64748B').text('logistics made smart', 50, 75);

        doc.fontSize(20).fillColor('#14213D').text('INVOICE', 0, 50, { align: 'right' });
        doc.fontSize(10).fillColor('#64748B')
          .text(`Invoice No: ${invoice.invoiceNumber}`, 0, 80, { align: 'right' })
          .text(`Date: ${new Date(invoice.createdAt).toLocaleDateString()}`, 0, 95, { align: 'right' })
          .text(`Due Date: ${invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : 'N/A'}`, 0, 110, { align: 'right' });

        doc.moveTo(50, 140).lineTo(550, 140).strokeColor('#E2E8F0').stroke();

        // Bill To & From
        doc.fontSize(10).fillColor('#64748B').text('BILL TO:', 50, 160);
        doc.fillColor('#14213D').font('Helvetica-Bold')
          .text((invoice.customer as any)?.name || 'Customer Name', 50, 175)
          .font('Helvetica')
          .text((invoice.customer as any)?.company || 'Company', 50, 190);

        doc.fillColor('#64748B').text('FROM:', 300, 160);
        doc.fillColor('#14213D').font('Helvetica-Bold')
          .text('FreightIQ Pvt. Ltd.', 300, 175)
          .font('Helvetica')
          .text('Belagavi, Karnataka', 300, 190)
          .text('India', 300, 205);

        // Shipment Details
        doc.moveTo(50, 240).lineTo(550, 240).strokeColor('#E2E8F0').stroke();
        doc.fontSize(12).font('Helvetica-Bold').fillColor('#14213D').text('SHIPMENT DETAILS', 50, 260);
        const shp = invoice.shipment as any;
        doc.fontSize(10).font('Helvetica').fillColor('#64748B')
          .text(`${shp?.shipmentNumber || 'N/A'} | ${shp?.origin?.city || 'Origin'} -> ${shp?.destination?.city || 'Dest'} | ${(shp?.cargo?.weight || 0)} kg`, 50, 280);

        // Line Items Table
        const tableTop = 330;
        doc.font('Helvetica-Bold').fillColor('#14213D')
          .text('Description', 50, tableTop)
          .text('Amount', 0, tableTop, { align: 'right' });
        
        doc.moveTo(50, tableTop + 20).lineTo(550, tableTop + 20).stroke();

        let y = tableTop + 30;
        doc.font('Helvetica').fillColor('#14213D');
        invoice.items.forEach((item: any) => {
          doc.text(item.description, 50, y);
          doc.text(`Rs. ${item.amount.toLocaleString()}`, 0, y, { align: 'right' });
          y += 20;
        });

        doc.moveTo(350, y + 10).lineTo(550, y + 10).stroke();
        
        // Totals
        y += 20;
        doc.text('Subtotal:', 350, y).text(`Rs. ${invoice.subtotal.toLocaleString()}`, 0, y, { align: 'right' });
        y += 20;
        doc.text(`GST (${invoice.gstRate}%):`, 350, y).text(`Rs. ${invoice.gstAmount.toLocaleString()}`, 0, y, { align: 'right' });
        y += 25;
        doc.font('Helvetica-Bold').fontSize(14).text('TOTAL:', 350, y).text(`Rs. ${invoice.total.toLocaleString()}`, 0, y, { align: 'right' });

        // Status Stamp
        if (invoice.status === InvoiceStatus.PAID) {
          doc.fontSize(30).fillColor('#16A34A').opacity(0.3)
            .text('PAID', 400, 450, { align: 'center' });
        }

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleOverdueInvoices() {
    const now = new Date();
    const result = await this.invoiceModel.updateMany(
      {
        status: InvoiceStatus.PENDING,
        dueDate: { $lt: now }
      },
      {
        $set: { status: InvoiceStatus.OVERDUE }
      }
    );
    Logger.log(`Marked ${result.modifiedCount} invoices as OVERDUE`, 'InvoicesService');
  }
}
