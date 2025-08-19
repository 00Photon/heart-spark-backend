import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsArray } from 'class-validator';
import { UserResponseDto } from './user-response.dto';

export class ApiResponseDto {
  @ApiProperty({ example: 'success', description: 'Status of the response' })
  @IsString()
  status: string;

  @ApiProperty({ example: 'User profile retrieved successfully', description: 'Response message' })
  @IsString()
  message: string;

  @ApiProperty({ type: [UserResponseDto], description: 'Array of user profile data' })
  @IsArray()
  data: UserResponseDto[];
}