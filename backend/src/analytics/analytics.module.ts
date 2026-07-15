import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { Shipment, ShipmentSchema } from '../schemas/shipment.schema';
import { Invoice, InvoiceSchema } from '../schemas/invoice.schema';
import { Driver, DriverSchema } from '../schemas/driver.schema';
import { Truck, TruckSchema } from '../schemas/truck.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Shipment.name, schema: ShipmentSchema },
      { name: Invoice.name, schema: InvoiceSchema },
      { name: Driver.name, schema: DriverSchema },
      { name: Truck.name, schema: TruckSchema },
    ]),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
