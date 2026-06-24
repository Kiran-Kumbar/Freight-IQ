import { IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateLocationDto {
  @ApiProperty({ example: 15.8497 })
  @IsNumber()
  lat: number;

  @ApiProperty({ example: 74.4977 })
  @IsNumber()
  lng: number;
}
