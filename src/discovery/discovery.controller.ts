import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { DiscoveryService } from './discovery.service';
import { LikeDto } from './dto/like.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthUser } from '../auth/decorators/auth-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserResponseDto } from '../profiles/dto/user-response.dto';

@ApiTags('Discovery')
@Controller('discovery')
export class DiscoveryController {
  constructor(private readonly discoveryService: DiscoveryService) {}

  @Get('users')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get users for discovery' })
  @ApiResponse({ status: 200, description: 'List of users', type: [UserResponseDto] })
  async getDiscoveryUsers(@AuthUser() user: JwtPayload) {
    return this.discoveryService.getDiscoveryUsers(user);
  }

  @Post('like/:userId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Like or unlike a user' })
  @ApiResponse({ status: 200, description: 'Like/unlike successful' })
  async likeUser(
    @AuthUser() user: JwtPayload,
    @Param('userId') toUserId: string,
    @Body() likeDto: LikeDto,
  ) {
    return this.discoveryService.likeUser(user, { toUserId, status: likeDto.status });
  }

  @Get('likes')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get list of users liked by the authenticated user' })
  @ApiResponse({ status: 200, description: 'List of liked users', type: [UserResponseDto] })
  async getLikedUsers(@AuthUser() user: JwtPayload) {
    return this.discoveryService.getLikedUsers(user);
  }
}