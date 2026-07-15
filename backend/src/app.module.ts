import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ShipmentsModule } from './shipments/shipments.module';
import { TrucksModule } from './trucks/trucks.module';
import { DriversModule } from './drivers/drivers.module';
import { InvoicesModule } from './invoices/invoices.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { HealthModule } from './health/health.module';
import { AiModule } from './ai/ai.module';
import { ScheduleModule } from '@nestjs/schedule';

// ── Schema imports ────────────────────────────────────────────
import { User,     UserSchema     } from './schemas/user.schema';
import { Truck,    TruckSchema    } from './schemas/truck.schema';
import { Driver,   DriverSchema   } from './schemas/driver.schema';
import { Customer, CustomerSchema } from './schemas/customer.schema';
import { Shipment, ShipmentSchema } from './schemas/shipment.schema';
import { Invoice,  InvoiceSchema  } from './schemas/invoice.schema';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 100,
    }]),
    ScheduleModule.forRoot(),
    // ── Config — loads .env, globally available ───────────────
    ConfigModule.forRoot({
      isGlobal:    true,
      envFilePath: ['.env', '../.env'],
      cache:       true,
    }),

    // ── MongoDB via Mongoose ──────────────────────────────────
    MongooseModule.forRootAsync({
      imports:    [ConfigModule],
      inject:     [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri:    config.getOrThrow<string>('MONGODB_URI'),
        dbName: 'freightiq',
        // Connection pool settings
        maxPoolSize:        10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS:    45000,
      }),
    }),

    // ── Register all schemas in one place ─────────────────────
    MongooseModule.forFeature([
      { name: User.name,     schema: UserSchema     },
      { name: Truck.name,    schema: TruckSchema    },
      { name: Driver.name,   schema: DriverSchema   },
      { name: Customer.name, schema: CustomerSchema },
      { name: Shipment.name, schema: ShipmentSchema },
      { name: Invoice.name,  schema: InvoiceSchema  },
    ]),

    // ── Feature modules ───────────────────────────────────────
    AuthModule,
    DashboardModule,
    ShipmentsModule,
    TrucksModule,
    DriversModule,
    InvoicesModule,
    AnalyticsModule,
    AiModule,
    HealthModule,
    // UsersModule,
    // CustomersModule,
    // InvoicesModule,
    // TrackingGateway (WebSocket),
  ],
  controllers: [AppController],
  providers:   [AppService],
})
export class AppModule {}
