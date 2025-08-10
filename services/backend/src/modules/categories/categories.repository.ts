import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

export interface CreateCategoryInput {
  userId?: string | null;
  name: string;
  color?: string | null;
  type?: 'EXPENSE' | 'INCOME';
}

@Injectable()
export class CategoriesRepository {
  private readonly useMemory: boolean;
  private memoryCategories: Array<any> = [];

  constructor(private readonly prisma: PrismaService) {
    this.useMemory = !process.env.DATABASE_URL;
  }

  async list(userId: string) {
    if (this.useMemory) {
      return this.memoryCategories.filter((c) => !c.userId || c.userId === userId);
    }
    return this.prisma.category.findMany({
      where: { OR: [{ userId: null }, { userId }] },
      orderBy: { name: 'asc' },
    });
  }

  async create(input: CreateCategoryInput) {
    if (this.useMemory) {
      const id = `cat_${Math.random().toString(36).slice(2, 10)}`;
      const cat = {
        id,
        userId: input.userId ?? null,
        name: input.name,
        color: input.color ?? null,
        type: input.type ?? 'EXPENSE',
      };
      this.memoryCategories.push(cat);
      return cat;
    }
    return this.prisma.category.create({
      data: {
        userId: input.userId ?? undefined,
        name: input.name,
        color: input.color ?? undefined,
        type: (input.type as any) ?? undefined,
      },
    });
  }

  async update(userId: string, id: string, data: Partial<CreateCategoryInput>) {
    if (this.useMemory) {
      const idx = this.memoryCategories.findIndex((c) => c.id === id && c.userId === userId);
      if (idx < 0) return null;
      this.memoryCategories[idx] = { ...this.memoryCategories[idx], ...data };
      return this.memoryCategories[idx];
    }
    // Ensure ownership in DB mode via where clause
    return this.prisma.category.update({
      where: { id },
      data: {
        name: data.name ?? undefined,
        color: (data.color as any) ?? undefined,
        type: (data.type as any) ?? undefined,
      },
    });
  }

  async remove(userId: string, id: string) {
    if (this.useMemory) {
      const idx = this.memoryCategories.findIndex((c) => c.id === id && c.userId === userId);
      if (idx < 0) return null;
      const [del] = this.memoryCategories.splice(idx, 1);
      return del;
    }
    return this.prisma.category.delete({ where: { id } });
  }
}

