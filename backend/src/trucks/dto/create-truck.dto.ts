import { IsString, IsNumber, IsEnum, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TruckStatus } from '../../schemas/truck.schema';

export class CreateTruckDto {
  @ApiProperty({ example: 'MH12AB1234' })
  @IsString()
  registrationNumber: string;

  @ApiProperty({ example: 'TATA' })
  @IsString()
  make: string;

  @ApiProperty({ example: 'LPS 4018' })
  @IsString()
  model: string;

  @ApiProperty({ example: 40 })
  @IsNumber()
  @Min(0)
  capacityTons: number;

  @ApiPropertyOptional({ enum: TruckStatus, default: TruckStatus.AVAILABLE })
  @IsOptional()
  @IsEnum(TruckStatus)
  status?: TruckStatus;

  @ApiPropertyOptional({ example: 'Flatbed' })
  @IsOptional()
  @IsString()
  vehicleType?: string;
}
