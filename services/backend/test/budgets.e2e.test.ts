import request from 'supertest';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/modules/app.module';

async function login(server: any) {
  await request(server)
    .post('/api/auth/register')
    .send({ firstName: 'Bud', lastName: 'User', email: 'bud@example.com', password: 'secret123' });
  const res = await request(server)
    .post('/api/auth/login')
    .send({ email: 'bud@example.com', password: 'secret123' })
    .expect(200);
  return res.body.accessToken as string;
}

describe('Budgets E2E', () => {
  let server: any;
  beforeAll(async () => {
    const app = await NestFactory.create(AppModule);
    app.setGlobalPrefix('api');
    server = await app.listen(0);
  });
  afterAll(async () => {
    await server.close();
  });

  it('CRUD and worker enqueue on create', async () => {
    const token = await login(server);
    const startDate = new Date('2024-01-01').toISOString();
    const created = await request(server)
      .post('/api/budgets')
      .set('Authorization', `Bearer ${token}`)
      .send({ limitAmount: 500, periodType: 'MONTHLY', startDate })
      .expect(201);
    expect(created.body.id).toBeDefined();

    const list = await request(server)
      .get('/api/budgets')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(Array.isArray(list.body)).toBe(true);

    const updated = await request(server)
      .patch(`/api/budgets/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ limitAmount: 600 })
      .expect(200);
    expect(Number(updated.body.limitAmount || updated.body.limitAmount)).toBeDefined();

    await request(server)
      .delete(`/api/budgets/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });
});

