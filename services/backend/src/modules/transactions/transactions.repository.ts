import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

export interface CreateTxnInput {
  userId: string;
  accountId?: string;
  merchant: string;
  amount: string | number;
  currency?: string;
  categoryId?: string | null;
  date: string | Date;
}

@Injectable()
export class TransactionsRepository {
  private readonly useMemory: boolean;
  private memoryTxns: Array<any> = [];

  constructor(private readonly prisma: PrismaService) {
    this.useMemory = !process.env.DATABASE_URL;
  }

  async create(input: CreateTxnInput) {
    if (this.useMemory) {
      const id = `txn_${Math.random().toString(36).slice(2, 10)}`;
      const txn = {
        id,
        userId: input.userId,
        accountId: input.accountId ?? 'acc_mem',
        merchant: input.merchant,
        amount: Number(input.amount),
        currency: input.currency ?? 'USD',
        categoryId: input.categoryId ?? null,
        date: new Date(input.date).toISOString(),
        createdAt: new Date().toISOString(),
        reconciled: false,
      };
      this.memoryTxns.push(txn);
      return txn;
    }
    return this.prisma.transaction.create({
      data: {
        userId: input.userId,
        accountId: input.accountId!,
        merchant: input.merchant,
        amount: input.amount as any,
        currency: input.currency ?? 'USD',
        categoryId: input.categoryId ?? undefined,
        date: new Date(input.date),
      },
    });
  }

  async findMany(userId: string) {
    if (this.useMemory) {
      return this.memoryTxns.filter((t) => t.userId === userId);
    }
    return this.prisma.transaction.findMany({ where: { userId }, orderBy: { date: 'desc' } });
  }

  async findById(userId: string, id: string) {
    if (this.useMemory) return this.memoryTxns.find((t) => t.id === id && t.userId === userId) || null;
    return this.prisma.transaction.findFirst({ where: { id, userId } });
  }

  async update(userId: string, id: string, data: Partial<CreateTxnInput>) {
    if (this.useMemory) {
      const idx = this.memoryTxns.findIndex((t) => t.id === id && t.userId === userId);
      if (idx < 0) return null;
      this.memoryTxns[idx] = { ...this.memoryTxns[idx], ...data };
      return this.memoryTxns[idx];
    }
    return this.prisma.transaction.update({ where: { id }, data: { ...data } as any });
  }

  async remove(userId: string, id: string) {
    if (this.useMemory) {
      const idx = this.memoryTxns.findIndex((t) => t.id === id && t.userId === userId);
      if (idx < 0) return null;
      const [del] = this.memoryTxns.splice(idx, 1);
      return del;
    }
    return this.prisma.transaction.delete({ where: { id } });
  }

  async bulkUpdateCategory(userId: string, ids: string[], categoryId: string | null) {
    if (this.useMemory) {
      let count = 0;
      for (const txn of this.memoryTxns) {
        if (txn.userId === userId && ids.includes(txn.id)) {
          txn.categoryId = categoryId;
          count += 1;
        }
      }
      return { count };
    }
    const result = await this.prisma.transaction.updateMany({
      where: { userId, id: { in: ids } },
      data: { categoryId: categoryId ?? undefined },
    });
    return { count: result.count };
  }

  // Reconciliation helpers (memory mode only)
  async countUnreconciled(userId: string, accountId?: string) {
    if (this.useMemory) {
      return this.memoryTxns.filter(
        (t) => t.userId === userId && (!accountId || t.accountId === accountId) && !t.reconciled
      ).length;
    }
    // Without a reconciled field in DB schema, return 0 in DB mode for now
    return 0;
  }

  async markReconciled(userId: string, ids: string[]) {
    if (this.useMemory) {
      let count = 0;
      for (const txn of this.memoryTxns) {
        if (txn.userId === userId && ids.includes(txn.id) && !txn.reconciled) {
          txn.reconciled = true;
          count += 1;
        }
      }
      return { count };
    }
    return { count: 0 };
  }

  async matchByFields(
    userId: string,
    rows: Array<{ merchant?: string; amount?: string | number; date?: string | Date }>,
    accountId?: string
  ) {
    if (this.useMemory) {
      const ids: string[] = [];
      for (const row of rows) {
        const rowDate = row.date ? new Date(row.date) : null;
        const rowDateStr = rowDate ? rowDate.toISOString().slice(0, 10) : null;
        const rowAmount = row.amount != null ? Number(row.amount) : null;
        const merchant = (row.merchant || '').toString().trim().toLowerCase();
        const found = this.memoryTxns.find(
          (t) =>
            t.userId === userId &&
            (!accountId || t.accountId === accountId) &&
            !t.reconciled &&
            t.merchant.toLowerCase() === merchant &&
            Number(t.amount) === rowAmount &&
            t.date.slice(0, 10) === rowDateStr
        );
        if (found) ids.push(found.id);
      }
      return ids;
    }
    return [];
  }
}

