import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class UsersRepository {
  private readonly useMemory: boolean;
  private memoryUsers: Array<{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    passwordHash: string;
    locale?: string;
    currency?: string;
    avatarUrl?: string;
  }> = [];

  constructor(private readonly prisma: PrismaService) {
    this.useMemory = !process.env.DATABASE_URL;
  }

  async findByEmail(email: string) {
    if (this.useMemory) {
      return this.memoryUsers.find((u) => u.email === email) || null;
    }
    return this.prisma.user.findUnique({ where: { email } });
  }

  async create(input: { firstName: string; lastName: string; email: string; passwordHash: string }) {
    if (this.useMemory) {
      const id = `mem_${Math.random().toString(36).slice(2, 10)}`;
      const user = { id, ...input };
      this.memoryUsers.push(user);
      return user;
    }
    return this.prisma.user.create({ data: input });
  }

  async findById(id: string) {
    if (this.useMemory) {
      return this.memoryUsers.find((u) => u.id === id) || null;
    }
    return this.prisma.user.findUnique({ where: { id } });
  }

  async updateById(id: string, data: any) {
    if (this.useMemory) {
      const idx = this.memoryUsers.findIndex((u) => u.id === id);
      if (idx >= 0) {
        this.memoryUsers[idx] = { ...this.memoryUsers[idx], ...data } as any;
        return this.memoryUsers[idx];
      }
      return null as any;
    }
    return this.prisma.user.update({ where: { id }, data });
  }
}

