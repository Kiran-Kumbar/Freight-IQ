import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Truck, TruckDocument, TruckStatus } from '../schemas/truck.schema';
import { CreateTruckDto } from './dto/create-truck.dto';
import { UpdateTruckDto } from './dto/update-truck.dto';

@Injectable()
export class TrucksService {
  constructor(
    @InjectModel(Truck.name) private truckModel: Model<TruckDocument>,
  ) {}

  async create(createTruckDto: CreateTruckDto): Promise<Truck> {
    try {
      const truck = new this.truckModel(createTruckDto);
      return await truck.save();
    } catch (error: any) {
      if (error.code === 11000) {
        throw new ConflictException('Truck with this registration number already exists');
      }
      throw error;
    }
  }

  async findAll(query: any): Promise<Truck[]> {
    const filter: any = {};
    if (query.status) {
      filter.status = query.status;
    }
    if (query.search) {
      filter.$or = [
        { registrationNumber: { $regex: query.search, $options: 'i' } },
        { model: { $regex: query.search, $options: 'i' } },
        { make: { $regex: query.search, $options: 'i' } },
      ];
    }
    return this.truckModel.find(filter).populate('assignedDriver', 'user licenseNumber').exec();
  }

  async findAvailable(): Promise<Truck[]> {
    return this.truckModel.find({ status: TruckStatus.AVAILABLE }).exec();
  }

  async findOne(id: string): Promise<Truck> {
    const truck = await this.truckModel.findById(id).populate('assignedDriver', 'user licenseNumber').exec();
    if (!truck) {
      throw new NotFoundException(`Truck with ID ${id} not found`);
    }
    return truck;
  }

  async update(id: string, updateTruckDto: UpdateTruckDto): Promise<Truck> {
    const truck = await this.truckModel.findByIdAndUpdate(id, updateTruckDto, { new: true }).exec();
    if (!truck) {
      throw new NotFoundException(`Truck with ID ${id} not found`);
    }
    return truck;
  }

  async remove(id: string): Promise<void> {
    const result = await this.truckModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Truck with ID ${id} not found`);
    }
  }
}
