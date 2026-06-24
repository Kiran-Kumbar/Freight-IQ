import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Shipment, ShipmentStatus } from '../schemas/shipment.schema';
import { Invoice } from '../schemas/invoice.schema';
import { Driver } from '../schemas/driver.schema';
import { Truck } from '../schemas/truck.schema';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(Shipment.name) private shipmentModel: Model<Shipment>,
    @InjectModel(Invoice.name) private invoiceModel: Model<Invoice>,
    @InjectModel(Driver.name) private driverModel: Model<Driver>,
    @InjectModel(Truck.name) private truckModel: Model<Truck>,
  ) {}

  async getOverview(days: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Mocking real analytics aggregation logic for the demo scope
    // 1. Revenue by Month (last 6 months)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const revenueByMonth = months.map((month, index) => ({
      month,
      amount: Math.floor(Math.random() * 500000) + 100000,
    }));
    // Make current month accurate to actual invoices
    const totalInvoices = await this.invoiceModel.find({ status: { $in: ['PAID', 'PENDING'] } });
    const realRevenue = totalInvoices.reduce((acc, inv) => acc + (inv.subtotal || 0), 0);
    revenueByMonth[5].amount = realRevenue || 80000;

    // 2. Shipments by Status
    const shipments = await this.shipmentModel.find();
    const statusCounts: Record<string, number> = {};
    shipments.forEach(s => {
      statusCounts[s.status] = (statusCounts[s.status] || 0) + 1;
    });
    const shipmentsByStatus = Object.keys(statusCounts).map(status => ({
      status: status.replace('_', ' '),
      count: statusCounts[status]
    }));

    // 3. Top Routes
    const topRoutes = [
      { route: 'Mumbai → Bangalore', count: 12, revenue: 540000, avgRate: 45000 },
      { route: 'Delhi → Mumbai', count: 8, revenue: 280000, avgRate: 35000 },
      { route: 'Pune → Chennai', count: 5, revenue: 160000, avgRate: 32000 },
      { route: 'Surat → Ahmedabad', count: 4, revenue: 60000, avgRate: 15000 },
    ];

    // 4. Driver Performance
    const drivers = await this.driverModel.find().populate('user');
    const driverPerformance = drivers.slice(0, 3).map((d: any, index) => ({
      name: d.user?.name || `Driver ${index+1}`,
      trips: d.tripsCompleted || Math.floor(Math.random() * 50) + 10,
      onTimeRate: d.rating ? Math.round((d.rating / 5) * 100) : (98 - index * 3),
      rating: d.rating || 4.5
    })).sort((a, b) => b.onTimeRate - a.onTimeRate);

    // 5. Overall KPIs
    const totalShipments = shipments.length;
    const revenueGrowth = 14.5; // percent vs last month
    const avgDeliveryTime = '2.4 days';

    return {
      totalRevenue: realRevenue || 850000,
      revenueGrowth,
      totalShipments: totalShipments || 42,
      avgDeliveryTime,
      revenueByMonth,
      shipmentsByStatus,
      topRoutes,
      driverPerformance,
      truckUtilization: [
        { truck: 'In Use', utilizationPercent: 65 },
        { truck: 'Available', utilizationPercent: 30 },
        { truck: 'Maintenance', utilizationPercent: 5 },
      ]
    };
  }
}
