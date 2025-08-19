import { Injectable, BadRequestException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserResponseDto } from '../profiles/dto/user-response.dto';
import { ConfigService } from '@nestjs/config';
import { plainToClass } from 'class-transformer';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { Prisma } from '@prisma/client';

// Define interface for likeUser input
interface LikeInput {
  toUserId: string;
  status: 'like' | 'unlike';
}

@Injectable()
export class DiscoveryService {
  private readonly logger = new Logger(DiscoveryService.name);
  private readonly zodiacCompatibility: Record<string, string[]> = {
    Aries: ['Leo', 'Sagittarius', 'Gemini', 'Aquarius'],
    Taurus: ['Virgo', 'Capricorn', 'Cancer', 'Pisces'],
    Gemini: ['Libra', 'Aquarius', 'Aries', 'Leo'],
    Cancer: ['Scorpio', 'Pisces', 'Taurus', 'Virgo'],
    Leo: ['Aries', 'Sagittarius', 'Gemini', 'Libra'],
    Virgo: ['Taurus', 'Capricorn', 'Cancer', 'Scorpio'],
    Libra: ['Gemini', 'Aquarius', 'Leo', 'Sagittarius'],
    Scorpio: ['Cancer', 'Pisces', 'Virgo', 'Capricorn'],
    Sagittarius: ['Aries', 'Leo', 'Libra', 'Aquarius'],
    Capricorn: ['Taurus', 'Virgo', 'Scorpio', 'Pisces'],
    Aquarius: ['Gemini', 'Libra', 'Aries', 'Sagittarius'],
    Pisces: ['Cancer', 'Scorpio', 'Taurus', 'Capricorn'],
  };

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async getDiscoveryUsers(user: JwtPayload, limit = 10, distanceKm = 50): Promise<UserResponseDto[]> {
    if (!user?.userId) {
      this.logger.error('Invalid user provided to getDiscoveryUsers');
      throw new BadRequestException('Invalid user');
    }

    const currentUser = await this.prisma.user.findUnique({
      where: { id: user.userId },
      select: {
        zodiacSign: true,
        interests: true,
        latitude: true,
        longitude: true,
      },
    });

    if (!currentUser) {
      this.logger.warn(`User not found for ID: ${user.userId}`);
      throw new BadRequestException('User not found');
    }

    const compatibleZodiacs = currentUser.zodiacSign
      ? this.zodiacCompatibility[currentUser.zodiacSign] || []
      : [];
    const interests = Array.isArray(currentUser.interests) ? currentUser.interests : [];

    try {
      const interestsJson = interests.length > 0 ? JSON.stringify(interests) : '[]';
      let users: any[] = await this.prisma.$queryRaw`
        SELECT 
          id, "fullName", bio, "zodiacSign", gender, interests, latitude, longitude, "createdAt"
        FROM "User"
        WHERE 
          id != ${user.userId}
          AND "zodiacSign" = ANY(${compatibleZodiacs.length > 0 ? compatibleZodiacs : []}::text[])
          AND (
            ${interests.length > 0 ? Prisma.sql`"interests"::jsonb @> ${interestsJson}::jsonb` : Prisma.sql`true`}
          )
          AND NOT EXISTS (
            SELECT 1 FROM "Like"
            WHERE "fromUserId" = ${user.userId}
            AND "toUserId" = "User".id
            AND status = 'like'
          )
        LIMIT ${limit}
      `;

      const filteredUsers = currentUser.latitude != null && currentUser.longitude != null
        ? users.filter((u) => {
            if (u.latitude == null || u.longitude == null) return false;
            const distance = this.calculateDistance(
              currentUser.latitude as number,
              currentUser.longitude as number,
              u.latitude as number,
              u.longitude as number,
            );
            return distance <= distanceKm;
          })
        : users;

      this.logger.debug(`Found ${filteredUsers.length} users for discovery for user ${user.userId}`);
      return filteredUsers.map((u) => plainToClass(UserResponseDto, u));
    } catch (error) {
      this.logger.error(`Failed to fetch discovery users: ${error.message}`);
      throw new BadRequestException(`Failed to fetch discovery users: ${error.message}`);
    }
  }

  async likeUser(user: JwtPayload, likeInput: LikeInput): Promise<void> {
    const { toUserId, status } = likeInput;

    if (!user?.userId || !toUserId) {
      this.logger.error('Invalid user or target user ID');
      throw new BadRequestException('Invalid user or target user ID');
    }

    if (user.userId === toUserId) {
      this.logger.error('User cannot like themselves');
      throw new BadRequestException('Cannot like yourself');
    }

    const currentUser = await this.prisma.user.findUnique({
      where: { id: user.userId },
      select: { role: true, dailyLikeCount: true },
    });

    if (!currentUser) {
      this.logger.warn(`User not found for ID: ${user.userId}`);
      throw new BadRequestException('User not found');
    }

    const toUser = await this.prisma.user.findUnique({
      where: { id: toUserId },
    });

    if (!toUser) {
      this.logger.warn(`Target user not found for ID: ${toUserId}`);
      throw new BadRequestException('Target user not found');
    }

    const dailyLikeLimit = this.configService.get<number>('DAILY_LIKE_LIMIT', 5);
    if (currentUser.role === 'user' && status === 'like' && currentUser.dailyLikeCount >= dailyLikeLimit) {
      this.logger.warn(`User ${user.userId} exceeded daily like limit`);
      throw new ForbiddenException('Daily like limit exceeded');
    }

    const existingLike = await this.prisma.like.findFirst({
      where: {
        fromUserId: user.userId,
        toUserId,
      },
    });

    if (existingLike && existingLike.status === status) {
      this.logger.warn(`User ${user.userId} already ${status}d user ${toUserId}`);
      throw new BadRequestException(`User already ${status}d`);
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.like.upsert({
        where: {
          fromUserId_toUserId: {
            fromUserId: user.userId,
            toUserId,
          },
        },
        update: {
          status,
          createdAt: new Date(),
        },
        create: {
          fromUserId: user.userId,
          toUserId,
          status,
          createdAt: new Date(),
        },
      });

      if (status === 'like' && currentUser.role === 'user') {
        await tx.user.update({
          where: { id: user.userId },
          data: { dailyLikeCount: { increment: 1 } },
        });
      }

      if (status === 'like') {
        const reciprocalLike = await tx.like.findFirst({
          where: {
            fromUserId: toUserId,
            toUserId: user.userId,
            status: 'like',
          },
        });

        if (reciprocalLike) {
          const [user1Id, user2Id] = [user.userId, toUserId].sort();
          await tx.match.upsert({
            where: {
              user1Id_user2Id: { user1Id, user2Id },
            },
            update: {},
            create: {
              user1Id,
              user2Id,
              createdAt: new Date(),
              status: 'active',
            },
          });
          this.logger.log(`Match created between users ${user1Id} and ${user2Id}`);
        }
      }
    });

    this.logger.log(`User ${user.userId} ${status}d user ${toUserId}`);
  }

  async getLikedUsers(user: JwtPayload): Promise<UserResponseDto[]> {
    if (!user?.userId) {
      this.logger.error('Invalid user provided to getLikedUsers');
      throw new BadRequestException('Invalid user');
    }

    try {
      const likes = await this.prisma.like.findMany({
        where: {
          fromUserId: user.userId,
          status: 'like',
        },
        include: {
          toUser: {
            select: {
              id: true,
              fullName: true,
              bio: true,
              zodiacSign: true,
              gender: true,
              interests: true,
              latitude: true,
              longitude: true,
              createdAt: true,
            },
          },
        },
      });

      this.logger.debug(`Found ${likes.length} liked users for user ${user.userId}`);
      return likes.map((like) => plainToClass(UserResponseDto, like.toUser));
    } catch (error) {
      this.logger.error(`Failed to fetch liked users: ${error.message}`);
      throw new BadRequestException(`Failed to fetch liked users: ${error.message}`);
    }
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  }
}