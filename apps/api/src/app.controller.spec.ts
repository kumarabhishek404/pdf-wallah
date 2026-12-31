import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health/health.controller';
import { PrismaService } from './prisma/prisma.service';
import { RedisService } from './redis/redis.service';
import { StorageService } from './storage/storage.service';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: PrismaService, useValue: { $queryRaw: async () => 1 } },
        { provide: RedisService, useValue: { client: null } },
        { provide: StorageService, useValue: { usingCloud: () => false } },
      ],
    }).compile();
    controller = app.get(HealthController);
  });

  it('reports api health', async () => {
    const result = await controller.check();
    expect(result.ok).toBe(true);
    expect(result.service).toBe('pdf-wallah-api');
  });
});
