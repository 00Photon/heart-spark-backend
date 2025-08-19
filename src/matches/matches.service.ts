import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Injectable()
export class MatchesService {
  constructor(private prisma: PrismaService) {}

  async getMatches(user: JwtPayload) {
    const matches = await this.prisma.match.findMany({
      where: {
        OR: [{ user1Id: user.userId }, { user2Id: user.userId }],
      },
      include: {
        user1: {
          select: { id: true, fullName: true, bio: true, zodiacSign: true, gender: true },
        },
        user2: {
          select: { id: true, fullName: true, bio: true, zodiacSign: true, gender: true },
        },
      },
    });

    return matches.map((match) => {
      const matchedUser = match.user1Id === user.userId ? match.user2 : match.user1;
      return {
        id: match.id,
        matchedUser,
        createdAt: match.createdAt,
      };
    });
  }
}