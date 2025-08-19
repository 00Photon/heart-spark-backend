import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LikeDto {
  @ApiProperty({ description: 'Like or unlike action', enum: ['like', 'unlike'] })
  @IsEnum(['like', 'unlike'])
  status: 'like' | 'unlike';
}