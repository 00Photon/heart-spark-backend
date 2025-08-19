import { Controller, Get, Patch, Body, UseGuards, Req, BadRequestException, Logger } from '@nestjs/common';
import { ProfilesService } from './profiles.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserResponseDto } from './dto/user-response.dto';
import { ApiResponseDto } from './dto/api-response.dto';
import { plainToClass } from 'class-transformer';

@ApiTags('profiles')
@Controller('profiles')
export class ProfilesController {
  private readonly logger = new Logger(ProfilesController.name);

  constructor(private readonly profilesService: ProfilesService) {}

  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile retrieved successfully', type: ApiResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 400, description: 'Invalid user ID' })
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getProfile(@Req() req: any): Promise<ApiResponseDto> {
    if (!req.user?.userId) {
      this.logger.error('User ID is undefined in request');
      throw new BadRequestException('Invalid user ID');
    }
    this.logger.log(`Fetching profile for user ID: ${req.user.userId}`);
    const user = await this.profilesService.getProfile(req.user.userId);
    return {
      status: 'success',
      message: 'User profile retrieved successfully',
      data: [plainToClass(UserResponseDto, user)],
    };
  }

  @ApiOperation({ summary: 'Update current user profile' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully', type: ApiResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 400, description: 'Invalid user ID' })
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('me')
  async updateProfile(@Req() req: any, @Body() updateProfileDto: UpdateProfileDto): Promise<ApiResponseDto> {
    if (!req.user?.userId) {
      this.logger.error('User ID is undefined in request');
      throw new BadRequestException('Invalid user ID');
    }
    this.logger.log(`Updating profile for user ID: ${req.user.userId}`);
    const user = await this.profilesService.updateProfile(req.user.userId, updateProfileDto);
    return {
      status: 'success',
      message: 'Profile updated successfully',
      data: [plainToClass(UserResponseDto, user)],
    };
  }
}