import { IsString, IsOptional, IsDateString, IsArray, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LocationDto {
  @ApiProperty({ example: 40.7128, description: 'Latitude of the user location' })
  @IsNumber()
  latitude: number;

  @ApiProperty({ example: -74.0060, description: 'Longitude of the user location' })
  @IsNumber()
  longitude: number;
}

export class UpdateProfileDto {
  @ApiProperty({ example: 'John Doe', required: false })
  @IsString()
  @IsOptional()
  fullName?: string;

  @ApiProperty({ example: 'Loves hiking and coffee', required: false })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiProperty({ example: 'Leo', required: false })
  @IsString()
  @IsOptional()
  zodiacSign?: string;

  @ApiProperty({ example: 'male', required: false })
  @IsString()
  @IsOptional()
  gender?: string;

  @ApiProperty({ example: '1990-01-01', required: false })
  @IsDateString()
  @IsOptional()
  dob?: string;

  @ApiProperty({ example: ['hiking', 'reading'], required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  interests?: string[];

  @ApiProperty({ type: LocationDto, required: false })
  @IsOptional()
  location?: LocationDto;
}