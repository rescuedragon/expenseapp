import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from '../routes/app.controller';
import { APP_PIPE } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { z } from 'zod';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { UploadsModule } from './uploads/uploads.module';
import { TransactionsModule } from './transactions/transactions.module';
import { CategoriesModule } from './categories/categories.module';
import { BudgetsModule } from './budgets/budgets.module';
import { NotificationsModule } from './notifications/notifications.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { JwtModule } from '@nestjs/jwt';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.string().regex(/^\d+$/).default('3001'),
  SWAGGER_ENABLED: z.string().optional(),
});

@Module({
  imports: [
    JwtModule.register({}),
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (env) => {
        const parsed = envSchema.safeParse(env);
        if (!parsed.success) {
          throw new Error('Invalid env: ' + JSON.stringify(parsed.error.format()));
        }
        return parsed.data;
      },
    }),
    AuthModule,
    ThrottlerModule.forRoot([
      { ttl: 60_000, limit: 30 },
      { ttl: 60_000, limit: 5, name: 'login' },
    ]),
    UsersModule,
    UploadsModule,
    CategoriesModule,
    BudgetsModule,
    NotificationsModule,
    DashboardModule,
    TransactionsModule,
  ],
  controllers: [AppController],
  providers: [
    PrismaService,
    { provide: 'EMAIL_SVC', useValue: { send: (..._args: any[]) => Promise.resolve() } },
    {
      provide: APP_PIPE,
      useFactory: () =>
        new ValidationPipe({
          whitelist: true,
          forbidNonWhitelisted: true,
          transform: true,
        }),
    },
    { provide: ThrottlerGuard, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
