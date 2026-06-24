import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Shipment, ShipmentDocument, ShipmentStatus } from '../schemas/shipment.schema';
import { Truck, TruckDocument, TruckStatus } from '../schemas/truck.schema';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';
import { AssignShipmentDto } from './dto/assign-shipment.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@Injectable()
export class ShipmentsService {
  constructor(
    @InjectModel(Shipment.name) private shipmentModel: Model<ShipmentDocument>,
    @InjectModel(Truck.name) private truckModel: Model<TruckDocument>,
  ) {}

  async create(createShipmentDto: CreateShipmentDto, userId: string): Promise<Shipment> {
    const shipment = new this.shipmentModel({
      ...createShipmentDto,
      timeline: [{
        status: ShipmentStatus.PENDING_ASSIGNMENT,
        note: 'Shipment created',
        updatedBy: new Types.ObjectId(userId),
        timestamp: new Date(),
      }],
    });
    return shipment.save();
  }

  async findAll(query: any): Promise<Shipment[]> {
    const filter: any = {};
    if (query.status) {
      filter.status = query.status;
    }
    if (query.search) {
      filter.$or = [
        { shipmentNumber: { $regex: query.search, $options: 'i' } },
        { 'origin.city': { $regex: query.search, $options: 'i' } },
        { 'destination.city': { $regex: query.search, $options: 'i' } },
      ];
    }
    // Simple date filtering
    if (query.startDate && query.endDate) {
      filter.createdAt = {
        $gte: new Date(query.startDate),
        $lte: new Date(query.endDate),
      };
    }

    return this.shipmentModel
      .find(filter)
      .populate('customer', 'name email company')
      .populate('assignedDriver', 'user licenseNumber')
      .populate('assignedTruck', 'registrationNumber')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<Shipment> {
    const shipment = await this.shipmentModel
      .findById(id)
      .populate('customer', 'name email company')
      .populate('assignedDriver', 'user licenseNumber')
      .populate('assignedTruck', 'registrationNumber')
      .populate('timeline.updatedBy', 'name role')
      .exec();
    if (!shipment) {
      throw new NotFoundException(`Shipment with ID ${id} not found`);
    }
    return shipment;
  }

  async findByTrackingToken(token: string): Promise<Shipment> {
    const shipment = await this.shipmentModel
      .findOne({ trackingToken: token })
      .select('-freightRate -extraCharges -specialInstructions -customer')
      .populate({
        path: 'assignedDriver',
        select: 'user currentLocation',
        populate: { path: 'user', select: 'name phone' }
      })
      .populate('assignedTruck', 'registrationNumber currentLocation')
      .exec();
    if (!shipment) {
      throw new NotFoundException(`Tracking token ${token} invalid`);
    }
    return shipment;
  }

  async update(id: string, updateShipmentDto: UpdateShipmentDto): Promise<Shipment> {
    const shipment = await this.shipmentModel
      .findByIdAndUpdate(id, updateShipmentDto, { new: true })
      .exec();
    if (!shipment) {
      throw new NotFoundException(`Shipment with ID ${id} not found`);
    }
    return shipment;
  }

  async remove(id: string): Promise<void> {
    const result = await this.shipmentModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Shipment with ID ${id} not found`);
    }
  }

  async assign(id: string, assignDto: AssignShipmentDto, userId: string): Promise<Shipment> {
    const shipment = await this.shipmentModel.findById(id);
    if (!shipment) {
      throw new NotFoundException(`Shipment with ID ${id} not found`);
    }

    // Update truck status
    await this.truckModel.findByIdAndUpdate(assignDto.truckId, {
      status: TruckStatus.IN_USE,
      assignedDriver: assignDto.driverId,
    });

    shipment.assignedDriver = new Types.ObjectId(assignDto.driverId);
    shipment.assignedTruck = new Types.ObjectId(assignDto.truckId);
    shipment.status = ShipmentStatus.ASSIGNED;
    
    shipment.timeline.push({
      status: ShipmentStatus.ASSIGNED,
      note: 'Driver and Truck assigned',
      updatedBy: new Types.ObjectId(userId),
      timestamp: new Date(),
      location: '',
    });

    return shipment.save();
  }

  async updateStatus(id: string, updateStatusDto: UpdateStatusDto, userId: string): Promise<Shipment> {
    const shipment = await this.shipmentModel.findById(id);
    if (!shipment) {
      throw new NotFoundException(`Shipment with ID ${id} not found`);
    }

    shipment.status = updateStatusDto.status;
    
    if (updateStatusDto.podImage) {
      shipment.podImage = updateStatusDto.podImage;
    }
    
    if (updateStatusDto.status === ShipmentStatus.DELIVERED) {
      shipment.actualDelivery = new Date();
      // Also release the truck ideally, but keep it simple
      if (shipment.assignedTruck) {
        await this.truckModel.findByIdAndUpdate(shipment.assignedTruck, {
          status: TruckStatus.AVAILABLE,
          assignedDriver: null,
        });
      }
    }

    shipment.timeline.push({
      status: updateStatusDto.status,
      note: updateStatusDto.note || `Status updated to ${updateStatusDto.status}`,
      location: updateStatusDto.location || '',
      updatedBy: new Types.ObjectId(userId),
      timestamp: new Date(),
    });

    return shipment.save();
  }
}
