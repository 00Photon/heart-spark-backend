import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { plainToClass } from 'class-transformer';

@Injectable()
export class ProfilesService {
  private readonly logger = new Logger(ProfilesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string): Promise<UserResponseDto> {
    if (!userId) {
      this.logger.error('Invalid userId provided to getProfile');
      throw new BadRequestException('Invalid user ID');
    }
    this.logger.log(`Fetching profile for user ID: ${userId}`);
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        bio: true,
        zodiacSign: true,
        gender: true,
        dob: true,
        interests: true,
        phone: true,
        isVerified: true,
        role: true,
        latitude: true,
        longitude: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!user) {
      this.logger.warn(`User not found for ID: ${userId}`);
      throw new NotFoundException('User not found');
    }
    return plainToClass(UserResponseDto, user);
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<UserResponseDto> {
    if (!userId) {
      this.logger.error('Invalid userId provided to updateProfile');
      throw new BadRequestException('Invalid user ID');
    }
    this.logger.log(`Updating profile for user ID: ${userId}`);
    const { fullName, bio, zodiacSign, gender, dob, interests, location } = updateProfileDto;
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        fullName,
        bio,
        zodiacSign,
        gender,
        dob: dob ? new Date(dob) : undefined,
        interests: interests ? interests : undefined,
        latitude: location?.latitude,
        longitude: location?.longitude,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        bio: true,
        zodiacSign: true,
        gender: true,
        dob: true,
        interests: true,
        phone: true,
        isVerified: true,
        role: true,
        latitude: true,
        longitude: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return plainToClass(UserResponseDto, user);
  }
}