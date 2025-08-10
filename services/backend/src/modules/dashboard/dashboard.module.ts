import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { PrismaService } from '../../common/prisma.service';
import { TransactionsRepository } from '../transactions/transactions.repository';
import { BudgetsRepository } from '../budgets/budgets.repository';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [DashboardController],
  providers: [PrismaService, TransactionsRepository, BudgetsRepository],
})
export class DashboardModule {}

