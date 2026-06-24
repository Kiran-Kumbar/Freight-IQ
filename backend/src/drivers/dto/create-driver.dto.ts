import { IsString, IsNumber, IsOptional, IsEmail, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDriverDto {
  @ApiProperty({ example: 'Ramesh Kumar' })
  @IsString()
  fullName: string;

  @ApiProperty({ example: 'ramesh@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '9876543210' })
  @IsString()
  phone: string;

  @ApiProperty({ example: 'DL1420110012345' })
  @IsString()
  licenseNumber: string;

  @ApiProperty({ example: 5 })
  @IsNumber()
  @Min(0)
  experienceYears: number;

  @ApiPropertyOptional({ example: '2028-12-31T00:00:00.000Z' })
  @IsOptional()
  @IsString()
  licenseExpiry?: string;
}
