import { PrismaClient, CategoryType, AccountType, PeriodType } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  try {
    const user1 = await prisma.user.upsert({
      where: { email: 'alice@example.com' },
      update: {},
      create: {
        firstName: 'Alice',
        lastName: 'Lee',
        email: 'alice@example.com',
        passwordHash: 'dev-hash',
        currency: 'USD',
      },
    });
    const user2 = await prisma.user.upsert({
      where: { email: 'bob@example.com' },
      update: {},
      create: {
        firstName: 'Bob',
        lastName: 'Ng',
        email: 'bob@example.com',
        passwordHash: 'dev-hash',
        currency: 'USD',
      },
    });

    const categories = await Promise.all([
      prisma.category.create({ data: { name: 'Groceries', type: CategoryType.EXPENSE, color: '#22c55e', userId: user1.id } }),
      prisma.category.create({ data: { name: 'Transport', type: CategoryType.EXPENSE, color: '#3b82f6', userId: user1.id } }),
      prisma.category.create({ data: { name: 'Dining', type: CategoryType.EXPENSE, color: '#f97316', userId: user1.id } }),
      prisma.category.create({ data: { name: 'Salary', type: CategoryType.INCOME, color: '#10b981', userId: user1.id } }),
    ]);

    const account = await prisma.account.create({
      data: {
        userId: user1.id,
        name: 'Checking',
        type: AccountType.CHECKING,
        currency: 'USD',
        balance: 0,
      },
    });

    const now = new Date();
    for (let i = 0; i < 30; i += 1) {
      const cat = categories[i % categories.length];
      const amt = (Math.random() * 90 + 10).toFixed(2);
      await prisma.transaction.create({
        data: {
          userId: user1.id,
          accountId: account.id,
          merchant: `Store ${i + 1}`,
          amount: amt,
          currency: 'USD',
          amountLocal: amt,
          categoryId: cat.id,
          date: new Date(now.getTime() - i * 86400000),
          tags: ['sample'],
          isRecurring: false,
        },
      });
    }

    await prisma.budget.create({
      data: {
        userId: user1.id,
        categoryId: categories[0].id,
        limitAmount: 500,
        periodType: PeriodType.MONTHLY,
        startDate: new Date(now.getFullYear(), now.getMonth(), 1),
      },
    });

    console.log('Seed complete:', { user1: user1.email, user2: user2.email });
  } finally {
    await new PrismaClient().$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
