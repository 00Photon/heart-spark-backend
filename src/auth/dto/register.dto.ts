import { IsEmail, IsString, MinLength, IsOptional, IsArray, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @IsEmail()
  @ApiProperty({ description: 'User email address', example: 'user@example.com' })
  email: string;

  @IsString()
  @MinLength(6)
  @ApiProperty({ description: 'User password (min 6 characters)', example: 'password123' })
  password: string;

  @IsString()
  @ApiProperty({ description: 'User full name', example: 'John Doe' })
  fullName: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: 'User zodiac sign', example: 'Leo' })
  zodiacSign?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: 'User gender', example: 'Male' })
  gender?: string;

  @IsOptional()
  @IsDateString()
  @ApiPropertyOptional({ description: 'User date of birth (ISO format)', example: '1990-06-15T00:00:00Z' })
  dob?: string;

  @IsOptional()
  @IsArray()
  @ApiPropertyOptional({ description: 'User interests', example: ['music', 'travel'] })
  interests?: string[];
}