import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

export interface CreateBudgetInput {
  userId: string;
  categoryId?: string | null;
  limitAmount: number | string;
  periodType?: 'MONTHLY' | 'WEEKLY' | 'YEARLY';
  startDate: string | Date;
  alerts?: any;
}

@Injectable()
export class BudgetsRepository {
  private readonly useMemory: boolean;
  private memoryBudgets: Array<any> = [];

  constructor(private readonly prisma: PrismaService) {
    this.useMemory = !process.env.DATABASE_URL;
  }

  async list(userId: string) {
    if (this.useMemory) return this.memoryBudgets.filter((b) => b.userId === userId);
    return this.prisma.budget.findMany({ where: { userId }, orderBy: { startDate: 'desc' } });
  }

  async create(input: CreateBudgetInput) {
    if (this.useMemory) {
      const id = `bud_${Math.random().toString(36).slice(2, 10)}`;
      const bud = {
        id,
        userId: input.userId,
        categoryId: input.categoryId ?? null,
        limitAmount: Number(input.limitAmount),
        periodType: input.periodType ?? 'MONTHLY',
        startDate: new Date(input.startDate).toISOString(),
        alerts: input.alerts ?? null,
      };
      this.memoryBudgets.push(bud);
      return bud;
    }
    return this.prisma.budget.create({
      data: {
        userId: input.userId,
        categoryId: input.categoryId ?? undefined,
        limitAmount: input.limitAmount as any,
        periodType: (input.periodType as any) ?? undefined,
        startDate: new Date(input.startDate),
        alerts: input.alerts ?? undefined,
      },
    });
  }

  async update(userId: string, id: string, data: Partial<CreateBudgetInput>) {
    if (this.useMemory) {
      const idx = this.memoryBudgets.findIndex((b) => b.id === id && b.userId === userId);
      if (idx < 0) return null;
      const updated = { ...this.memoryBudgets[idx], ...data };
      if (data.startDate) updated.startDate = new Date(data.startDate).toISOString();
      if (data.limitAmount != null) updated.limitAmount = Number(data.limitAmount);
      this.memoryBudgets[idx] = updated;
      return updated;
    }
    return this.prisma.budget.update({
      where: { id },
      data: {
        categoryId: data.categoryId ?? undefined,
        limitAmount: (data.limitAmount as any) ?? undefined,
        periodType: (data.periodType as any) ?? undefined,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        alerts: data.alerts ?? undefined,
      },
    });
  }

  async remove(userId: string, id: string) {
    if (this.useMemory) {
      const idx = this.memoryBudgets.findIndex((b) => b.id === id && b.userId === userId);
      if (idx < 0) return null;
      const [del] = this.memoryBudgets.splice(idx, 1);
      return del;
    }
    return this.prisma.budget.delete({ where: { id } });
  }
}

