import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcryptjs from 'bcryptjs';
import { Driver, DriverDocument } from '../schemas/driver.schema';
import { User, UserDocument, UserRole } from '../schemas/user.schema';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { UpdateLocationDto } from './dto/update-location.dto';

@Injectable()
export class DriversService {
  constructor(
    @InjectModel(Driver.name) private driverModel: Model<DriverDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async create(createDriverDto: CreateDriverDto): Promise<{ driver: Driver; password: string }> {
    // Check if user email exists
    const existingUser = await this.userModel.findOne({ email: createDriverDto.email });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Auto generate random password
    const rawPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcryptjs.hash(rawPassword, 10);

    // Create User
    const user = new this.userModel({
      name: createDriverDto.fullName,
      email: createDriverDto.email,
      password: hashedPassword,
      phone: createDriverDto.phone,
      role: UserRole.DRIVER,
    });
    await user.save();

    // Create Driver profile
    try {
      const driver = new this.driverModel({
        user: user._id,
        licenseNumber: createDriverDto.licenseNumber,
        experienceYears: createDriverDto.experienceYears,
        licenseExpiry: createDriverDto.licenseExpiry ? new Date(createDriverDto.licenseExpiry) : new Date(Date.now() + 5 * 365 * 24 * 60 * 60 * 1000), // default +5 yrs
      });
      await driver.save();
      
      const populatedDriver = await this.driverModel.findById(driver._id).populate('user', '-password').exec();
      
      return { driver: populatedDriver!, password: rawPassword };
    } catch (error: any) {
      // Rollback user creation if driver fails
      await this.userModel.findByIdAndDelete(user._id);
      if (error.code === 11000) {
        throw new ConflictException('Driver profile already exists for this license');
      }
      throw error;
    }
  }

  async findAll(query: any): Promise<Driver[]> {
    const filter: any = {};
    if (query.search) {
      // Need aggregate or complex query to search by user.name, keeping it simple for now
    }
    return this.driverModel.find(filter).populate('user', '-password').exec();
  }

  async findAvailable(): Promise<Driver[]> {
    return this.driverModel.find({ isAvailable: true }).populate('user', '-password').exec();
  }

  async findOne(id: string): Promise<Driver> {
    const driver = await this.driverModel.findById(id).populate('user', '-password').exec();
    if (!driver) {
      throw new NotFoundException(`Driver with ID ${id} not found`);
    }
    return driver;
  }

  async getSensitiveDetails(id: string): Promise<Driver> {
    const driver = await this.driverModel.findById(id)
      .select('+aadharNumber +panNumber +bankAccountNumber +ifscCode')
      .populate('user', '-password')
      .exec();
    if (!driver) {
      throw new NotFoundException(`Driver with ID ${id} not found`);
    }
    return driver;
  }

  async update(id: string, updateDriverDto: UpdateDriverDto): Promise<Driver> {
    const driver = await this.driverModel.findByIdAndUpdate(id, updateDriverDto, { new: true }).exec();
    if (!driver) {
      throw new NotFoundException(`Driver with ID ${id} not found`);
    }
    return driver;
  }

  async remove(id: string): Promise<void> {
    const driver = await this.driverModel.findByIdAndDelete(id).exec();
    if (!driver) {
      throw new NotFoundException(`Driver with ID ${id} not found`);
    }
    // Also delete user
    await this.userModel.findByIdAndDelete(driver.user).exec();
  }

  async updateLocation(id: string, updateLocationDto: UpdateLocationDto): Promise<Driver> {
    const driver = await this.driverModel.findById(id);
    if (!driver) throw new NotFoundException('Driver not found');
    
    driver.currentLocation = {
      lat: updateLocationDto.lat,
      lng: updateLocationDto.lng,
      updatedAt: new Date(),
    };
    return driver.save();
  }
}
