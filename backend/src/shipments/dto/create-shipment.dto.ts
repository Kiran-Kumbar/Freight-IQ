import {
  IsString, IsNumber, IsOptional, IsBoolean,
  ValidateNested, IsMongoId, Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ShipmentLocationDto {
  @ApiProperty({ example: '123 Warehouse St' })
  @IsString()
  address: string;

  @ApiProperty({ example: 15.8497 })
  @IsNumber()
  lat: number;

  @ApiProperty({ example: 74.4977 })
  @IsNumber()
  lng: number;

  @ApiPropertyOptional({ example: 'Belagavi' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 'Karnataka' })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({ example: '590001' })
  @IsOptional()
  @IsString()
  pincode?: string;
}

export class CargoDetailsDto {
  @ApiProperty({ example: 'Steel Pipes' })
  @IsString()
  description: string;

  @ApiProperty({ example: 5000, description: 'Weight in kg' })
  @IsNumber()
  @Min(0)
  weight: number;

  @ApiPropertyOptional({ example: 12, description: 'Volume in cubic meters' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  volume?: number;

  @ApiPropertyOptional({ example: 'Loose' })
  @IsOptional()
  @IsString()
  packagingType?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isHazardous?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  requiresRefrigeration?: boolean;
}

export class CreateShipmentDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  @IsMongoId()
  customer: string;

  @ApiProperty({ type: ShipmentLocationDto })
  @ValidateNested()
  @Type(() => ShipmentLocationDto)
  origin: ShipmentLocationDto;

  @ApiProperty({ type: ShipmentLocationDto })
  @ValidateNested()
  @Type(() => ShipmentLocationDto)
  destination: ShipmentLocationDto;

  @ApiProperty({ type: CargoDetailsDto })
  @ValidateNested()
  @Type(() => CargoDetailsDto)
  cargo: CargoDetailsDto;

  @ApiPropertyOptional({ example: '2023-12-01T00:00:00.000Z' })
  @IsOptional()
  @IsString() // Will parse to Date later or validate as Date
  estimatedDelivery?: string;

  @ApiProperty({ example: 15000, description: 'Freight rate in ₹' })
  @IsNumber()
  @Min(0)
  freightRate: number;

  @ApiPropertyOptional({ example: 'Handle with care' })
  @IsOptional()
  @IsString()
  specialInstructions?: string;

  @ApiPropertyOptional({ example: 350 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  distanceKm?: number;
}
