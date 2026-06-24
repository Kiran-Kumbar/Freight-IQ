import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Truck, TruckDocument, TruckStatus } from '../schemas/truck.schema';
import { Shipment, ShipmentDocument, ShipmentStatus } from '../schemas/shipment.schema';
import { Invoice, InvoiceDocument, InvoiceStatus } from '../schemas/invoice.schema';

export interface DashboardStats {
  activeTrucks:       number;
  shipmentsToday:     number;
  deliveredThisMonth: number;
  revenueThisMonth:   number;
  recentActivity:     RecentActivity[];
  activeShipments:    ActiveShipment[];
}

export interface RecentActivity {
  id:          string;
  shipmentNumber: string;
  status:      string;
  description: string;
  timestamp:   Date;
}

export interface ActiveShipment {
  _id:            string;
  shipmentNumber: string;
  origin:         string;
  destination:    string;
  status:         string;
  driverName:     string;
  truckNumber:    string;
}

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Truck.name)    private truckModel:    Model<TruckDocument>,
    @InjectModel(Shipment.name) private shipmentModel: Model<ShipmentDocument>,
    @InjectModel(Invoice.name)  private invoiceModel:  Model<InvoiceDocument>,
  ) {}

  async getStats(): Promise<DashboardStats> {
    const now            = new Date();
    const startOfToday   = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth   = new Date(now.getFullYear(), now.getMonth(), 1);

    // ── Run all queries concurrently ─────────────────────────
    const [
      activeTrucks,
      shipmentsToday,
      deliveredThisMonth,
      revenueResult,
      recentActivityRaw,
      activeShipmentsRaw,
    ] = await Promise.all([

      // Active trucks (available or currently in use)
      this.truckModel.countDocuments({
        status: { $in: [TruckStatus.AVAILABLE, TruckStatus.IN_USE] },
      }),

      // Shipments created today
      this.shipmentModel.countDocuments({
        createdAt: { $gte: startOfToday },
      }),

      // Delivered this calendar month
      this.shipmentModel.countDocuments({
        status:          ShipmentStatus.DELIVERED,
        actualDelivery:  { $gte: startOfMonth },
      }),

      // Revenue this month (paid + invoiced shipments)
      this.shipmentModel.aggregate<{ total: number }>([
        {
          $match: {
            status:    { $in: [ShipmentStatus.INVOICED, ShipmentStatus.PAID] },
            createdAt: { $gte: startOfMonth },
          },
        },
        { $group: { _id: null, total: { $sum: '$freightRate' } } },
      ]),

      // Recent activity — latest 10 timeline events across shipments
      this.shipmentModel.aggregate([
        { $match: { 'timeline.0': { $exists: true } } },
        { $unwind: '$timeline' },
        { $sort: { 'timeline.timestamp': -1 } },
        { $limit: 10 },
        {
          $project: {
            shipmentNumber: 1,
            status:      '$timeline.status',
            note:        '$timeline.note',
            timestamp:   '$timeline.timestamp',
          },
        },
      ]),

      // Active (in-transit) shipments for the sidebar list
      this.shipmentModel
        .find({
          status: {
            $in: [ShipmentStatus.IN_TRANSIT, ShipmentStatus.AT_PICKUP, ShipmentStatus.LOADED],
          },
        })
        .limit(8)
        .populate('assignedDriver', 'user')
        .populate('assignedTruck',  'registrationNumber')
        .lean(),
    ]);

    // ── Shape recent activity ─────────────────────────────────
    const recentActivity: RecentActivity[] = recentActivityRaw.map((a) => ({
      id:             `${String(a._id)}_${new Date(a.timestamp as Date).getTime()}`,
      shipmentNumber: a.shipmentNumber as string,
      status:         a.status as string,
      description:    (a.note as string) || `Status updated to ${a.status as string}`,
      timestamp:      a.timestamp as Date,
    }));

    // ── Shape active shipments ────────────────────────────────
    const activeShipments: ActiveShipment[] = (activeShipmentsRaw as Record<string, unknown>[]).map((s) => ({
      _id:            String(s._id),
      shipmentNumber: s.shipmentNumber as string,
      origin:         (s.origin as { city?: string; address: string })?.city
                      || (s.origin as { address: string })?.address || '',
      destination:    (s.destination as { city?: string; address: string })?.city
                      || (s.destination as { address: string })?.address || '',
      status:         s.status as string,
      driverName:     (s.assignedDriver as { name?: string } | null)?.name || 'Unassigned',
      truckNumber:    (s.assignedTruck as { registrationNumber?: string } | null)?.registrationNumber || '—',
    }));

    return {
      activeTrucks,
      shipmentsToday,
      deliveredThisMonth,
      revenueThisMonth: revenueResult[0]?.total ?? 0,
      recentActivity,
      activeShipments,
    };
  }
}
