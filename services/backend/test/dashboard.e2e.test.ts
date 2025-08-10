import request from 'supertest';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/modules/app.module';

async function login(server: any) {
  await request(server)
    .post('/api/auth/register')
    .send({ firstName: 'Dash', lastName: 'User', email: 'dash@example.com', password: 'secret123' });
  const res = await request(server)
    .post('/api/auth/login')
    .send({ email: 'dash@example.com', password: 'secret123' })
    .expect(200);
  return res.body.accessToken as string;
}

describe('Dashboard E2E', () => {
  let server: any;
  beforeAll(async () => {
    const app = await NestFactory.create(AppModule);
    app.setGlobalPrefix('api');
    server = await app.listen(0);
  });
  afterAll(async () => {
    await server.close();
  });

  it('Summary returns totals and budgets status', async () => {
    const token = await login(server);

    // create some txns
    await request(server)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ merchant: 'A', amount: 10, date: new Date().toISOString(), categoryId: 'cat1' })
      .expect(201);
    await request(server)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ merchant: 'B', amount: 15, date: new Date().toISOString(), categoryId: 'cat2' })
      .expect(201);

    // create a budget
    await request(server)
      .post('/api/budgets')
      .set('Authorization', `Bearer ${token}`)
      .send({ limitAmount: 100, periodType: 'MONTHLY', startDate: new Date().toISOString() })
      .expect(201);

    const res = await request(server)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.range).toBeDefined();
    expect(res.body.totalsByCategory).toBeDefined();
    expect(res.body.totalsByAccount).toBeDefined();
    expect(Array.isArray(res.body.budgetsStatus)).toBe(true);
  });
});

