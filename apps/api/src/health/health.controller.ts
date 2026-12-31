import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { StorageService } from '../storage/storage.service';

@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly storage: StorageService,
  ) {}

  @Get()
  async check() {
    await this.prisma.$queryRaw`SELECT 1`;
    let redis = 'down';
    try {
      if (this.redis.client) {
        const pong = await this.redis.client.ping();
        redis = pong === 'PONG' ? 'up' : 'down';
      } else {
        redis = 'disabled';
      }
    } catch {
      redis = 'down';
    }
    return {
      ok: true,
      service: 'pdf-wallah-api',
      storage: this.storage.usingCloud() ? 'gcs' : 'local',
      redis,
      time: new Date().toISOString(),
    };
  }
}
