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

  async getRevenueSummary() {
    const now = new Date();
    // 5. Revenue Growth
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    
    const growthAgg = await this.invoiceModel.aggregate([
      { 
        $match: { 
          createdAt: { $gte: previousMonthStart },
          status: { $nin: ['CANCELLED', 'DRAFT'] }
        } 
      },
      {
        $group: {
          _id: {
            $cond: [
              { $gte: ['$createdAt', currentMonthStart] },
              'current',
              'previous'
            ]
          },
          total: { $sum: '$total' }
        }
      }
    ]);
    
    let currentMonthRevenue = 0;
    let previousMonthRevenue = 0;
    growthAgg.forEach(g => {
      if (g._id === 'current') currentMonthRevenue = g.total;
      else if (g._id === 'previous') previousMonthRevenue = g.total;
    });

    let revenueGrowth = null;
    if (previousMonthRevenue > 0) {
      revenueGrowth = Number((((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100).toFixed(1));
    } else if (currentMonthRevenue > 0) {
      revenueGrowth = 100;
    }

    // 7. Overall KPIs (Real data)
    const totalRevAgg = await this.invoiceModel.aggregate([
      { $match: { status: { $nin: ['CANCELLED', 'DRAFT'] } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    const totalRevenue = totalRevAgg.length > 0 ? totalRevAgg[0].total : 0;

    return { totalRevenue, revenueGrowth };
  }

  async getTopRoutes(limit = 5) {
    const topRoutesAgg = await this.shipmentModel.aggregate([
      {
        $group: {
          _id: { origin: '$origin.city', destination: '$destination.city' },
          count: { $sum: 1 },
          revenue: { $sum: '$freightRate' }
        }
      },
      {
        $project: {
          route: { 
            $concat: [
              { $ifNull: ['$_id.origin', 'Unknown'] }, 
              ' → ', 
              { $ifNull: ['$_id.destination', 'Unknown'] }
            ] 
          },
          count: 1,
          revenue: 1,
          avgRate: { $divide: ['$revenue', '$count'] }
        }
      },
      { $sort: { count: -1 } },
      { $limit: limit }
    ]);
    return topRoutesAgg.map(r => ({
      route: r.route,
      count: r.count,
      revenue: r.revenue,
      avgRate: r.avgRate
    }));
  }

  async getDriverPerformance(limit = 3) {
    const drivers = await this.driverModel.find().populate('user');
    return drivers
      .map((d: any) => ({
        driverId: d._id,
        name: d.user?.name || 'Unknown Driver',
        trips: d.totalTrips || 0,
        onTimeRate: d.rating ? Math.round((d.rating / 5) * 100) : 0,
        rating: d.rating || 0
      }))
      .sort((a, b) => b.trips - a.trips)
      .slice(0, limit);
  }

  async getOverview(days: number) {
    const now = new Date();
    
    // 1. Revenue by Month (last 6 calendar months)
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const revenueAgg = await this.invoiceModel.aggregate([
      { 
        $match: { 
          createdAt: { $gte: sixMonthsAgo },
          status: { $nin: ['CANCELLED', 'DRAFT'] } 
        } 
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          total: { $sum: '$total' }
        }
      }
    ]);

    const revenueByMonth = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = d.toISOString().substring(0, 7); // YYYY-MM
      const monthName = d.toLocaleString('default', { month: 'short' });
      const found = revenueAgg.find(a => a._id === monthStr);
      revenueByMonth.push({
        month: monthName,
        amount: found ? found.total : 0
      });
    }

    // 2. Shipments by Status (using $group)
    const statusAgg = await this.shipmentModel.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const shipmentsByStatus = statusAgg.map(s => ({
      status: s._id.replace('_', ' '),
      count: s.count
    }));

    // 3. Top Routes
    const topRoutes = await this.getTopRoutes(5);

    // 4. Driver Performance
    const driverPerformance = await this.getDriverPerformance(3);

    // 5 & 7. Revenue Summary
    const { totalRevenue, revenueGrowth } = await this.getRevenueSummary();

    // 6. Avg Delivery Time
    const avgDeliveryAgg = await this.shipmentModel.aggregate([
      {
        $match: {
          status: { $in: ['DELIVERED', 'INVOICED', 'PAID'] },
          actualDelivery: { $ne: null }
        }
      },
      {
        $group: {
          _id: null,
          avgDiffMs: {
            $avg: { $subtract: ['$actualDelivery', '$createdAt'] }
          }
        }
      }
    ]);

    let avgDeliveryTime = null;
    if (avgDeliveryAgg.length > 0 && avgDeliveryAgg[0].avgDiffMs) {
      const days = avgDeliveryAgg[0].avgDiffMs / (1000 * 60 * 60 * 24);
      avgDeliveryTime = `${days.toFixed(1)} days`;
    }

    const totalShipments = await this.shipmentModel.countDocuments();

    // 8. Truck Utilization
    const truckCounts = await this.truckModel.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const totalTrucks = truckCounts.reduce((acc, curr) => acc + curr.count, 0);
    const truckUtilization = truckCounts.map(tc => {
      let truckLabel = tc._id;
      if (tc._id === 'IN_USE') truckLabel = 'In Use';
      else if (tc._id === 'MAINTENANCE') truckLabel = 'Maintenance';
      else if (tc._id === 'AVAILABLE') truckLabel = 'Available';
      else if (tc._id === 'RETIRED') truckLabel = 'Retired';
      return {
        truck: truckLabel,
        utilizationPercent: totalTrucks > 0 ? Math.round((tc.count / totalTrucks) * 100) : 0
      };
    });
    
    // Ensure all standard labels exist even if count is 0
    ['In Use', 'Available', 'Maintenance'].forEach(label => {
      if (!truckUtilization.find(t => t.truck === label)) {
        truckUtilization.push({ truck: label, utilizationPercent: 0 });
      }
    });

    return {
      totalRevenue,
      revenueGrowth,
      totalShipments,
      avgDeliveryTime,
      revenueByMonth,
      shipmentsByStatus,
      topRoutes,
      driverPerformance,
      truckUtilization
    };
  }
}
