import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { Shipment, ShipmentSchema } from '../schemas/shipment.schema';
import { Invoice, InvoiceSchema } from '../schemas/invoice.schema';
import { Driver, DriverSchema } from '../schemas/driver.schema';
import { Truck, TruckSchema } from '../schemas/truck.schema';
import { AiConversation, AiConversationSchema } from '../schemas/ai-conversation.schema';
import { AnalyticsModule } from '../analytics/analytics.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Shipment.name, schema: ShipmentSchema },
      { name: Invoice.name, schema: InvoiceSchema },
      { name: Driver.name, schema: DriverSchema },
      { name: Truck.name, schema: TruckSchema },
      { name: AiConversation.name, schema: AiConversationSchema },
    ]),
    AnalyticsModule
  ],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}
