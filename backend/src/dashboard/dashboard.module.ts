import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Truck, TruckSchema } from '../schemas/truck.schema';
import { Shipment, ShipmentSchema } from '../schemas/shipment.schema';
import { Invoice, InvoiceSchema } from '../schemas/invoice.schema';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    AuthModule,
    MongooseModule.forFeature([
      { name: Truck.name,    schema: TruckSchema    },
      { name: Shipment.name, schema: ShipmentSchema },
      { name: Invoice.name,  schema: InvoiceSchema  },
    ]),
  ],
  controllers: [DashboardController],
  providers:   [DashboardService],
})
export class DashboardModule {}
