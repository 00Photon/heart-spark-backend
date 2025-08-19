import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsDate, IsArray } from 'class-validator';

export class UserResponseDto {
  @ApiProperty({ example: 'uuid-string', description: 'Unique identifier of the user' })
  @IsString()
  id: string;

  @ApiProperty({ example: 'user@example.com', description: 'User email' })
  @IsString()
  email: string;

  @ApiProperty({ example: 'John Doe', required: false, description: 'Full name of the user' })
  @IsString()
  @IsOptional()
  fullName?: string;

  @ApiProperty({ example: 'Loves hiking and coffee', required: false, description: 'User bio' })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiProperty({ example: 'Leo', required: false, description: 'Zodiac sign of the user' })
  @IsString()
  @IsOptional()
  zodiacSign?: string;

  @ApiProperty({ example: 'male', required: false, description: 'Gender of the user' })
  @IsString()
  @IsOptional()
  gender?: string;

  @ApiProperty({ example: '1990-01-01', required: false, description: 'Date of birth' })
  @IsDate()
  @IsOptional()
  dob?: Date;

  @ApiProperty({ example: ['hiking', 'reading'], required: false, description: 'User interests' })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  interests?: string[];

  @ApiProperty({ example: '1234567890', required: false, description: 'User phone number' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: false, description: 'Verification status' })
  @IsBoolean()
  isVerified: boolean;

  @ApiProperty({ example: 'user', description: 'User role' })
  @IsString()
  role: string;

  @ApiProperty({ example: 40.7128, required: false, description: 'Latitude of user location' })
  @IsOptional()
  latitude?: number;

  @ApiProperty({ example: -74.0060, required: false, description: 'Longitude of user location' })
  @IsOptional()
  longitude?: number;

  @ApiProperty({ example: '2025-08-16T23:54:00.000Z', description: 'Account creation date' })
  @IsDate()
  createdAt: Date;

  @ApiProperty({ example: '2025-08-16T23:54:00.000Z', description: 'Last update date' })
  @IsDate()
  updatedAt: Date;
}