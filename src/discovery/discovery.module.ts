import { Module } from '@nestjs/common';
import { DiscoveryService } from './discovery.service';
import { DiscoveryController } from './discovery.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [DiscoveryController],
  providers: [DiscoveryService, PrismaService],
})
export class DiscoveryModule {}