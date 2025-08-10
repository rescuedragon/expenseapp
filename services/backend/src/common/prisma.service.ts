import { INestApplication, Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    if (process.env.DATABASE_URL) {
      await this.$connect();
    }
  }

  async enableShutdownHooks(app: INestApplication) {
    // Optional in this scaffold; Prisma types depend on runtime bindings.
    // No-op to satisfy tests without DB.
    return app;
  }
}

