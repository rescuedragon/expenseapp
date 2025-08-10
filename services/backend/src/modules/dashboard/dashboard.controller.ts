import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/auth.guard';
import { TransactionsRepository } from '../transactions/transactions.repository';
import { BudgetsRepository } from '../budgets/budgets.repository';

function parseRange(start?: string, end?: string) {
  const now = new Date();
  const s = start ? new Date(start) : new Date(now.getFullYear(), now.getMonth(), 1);
  const e = end ? new Date(end) : new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { start: s, end: e };
}

@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(
    private readonly txns: TransactionsRepository,
    private readonly budgets: BudgetsRepository
  ) {}

  @Get('summary')
  async summary(
    @Req() req: any,
    @Query('start') start?: string,
    @Query('end') end?: string
  ) {
    const userId = req.user.sub as string;
    const { start: s, end: e } = parseRange(start, end);
    const all = await this.txns.findMany(userId);
    const inRange = (all as any[]).filter((t) => {
      const d = new Date(t.date);
      return d >= s && d <= e;
    });

    // totals by categoryId
    const totalsByCategory: Record<string, number> = {};
    for (const t of inRange) {
      const key = (t.categoryId || 'uncategorized') as string;
      totalsByCategory[key] = (totalsByCategory[key] || 0) + Number(t.amount || 0);
    }

    // totals by accountId
    const totalsByAccount: Record<string, number> = {};
    for (const t of inRange) {
      const key = (t.accountId || 'unknown') as string;
      totalsByAccount[key] = (totalsByAccount[key] || 0) + Number(t.amount || 0);
    }

    // budgets status
    const userBudgets = await this.budgets.list(userId);
    const budgetsStatus = (userBudgets as any[]).map((b) => {
      const limit = Number(b.limitAmount || 0);
      let periodStart = new Date(b.startDate || s);
      // align period to current view start if earlier
      if (periodStart < s) periodStart = s;
      const periodEnd = e;
      const spent = inRange
        .filter((t) => {
          const d = new Date(t.date);
          return d >= periodStart && d <= periodEnd && (!b.categoryId || t.categoryId === b.categoryId);
        })
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);
      const usage = limit > 0 ? Math.min(1, spent / limit) : 0;
      return { id: b.id, limitAmount: limit, spent, usage };
    });

    return {
      range: { start: s.toISOString(), end: e.toISOString() },
      totalsByCategory,
      totalsByAccount,
      budgetsStatus,
    };
  }
}

