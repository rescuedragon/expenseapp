import request from 'supertest';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/modules/app.module';

async function login(server: any) {
  await request(server)
    .post('/api/auth/register')
    .send({ firstName: 'Cat', lastName: 'User', email: 'cat@example.com', password: 'secret123' });
  const res = await request(server)
    .post('/api/auth/login')
    .send({ email: 'cat@example.com', password: 'secret123' })
    .expect(200);
  return res.body.accessToken as string;
}

describe('Categories E2E', () => {
  let server: any;
  beforeAll(async () => {
    const app = await NestFactory.create(AppModule);
    app.setGlobalPrefix('api');
    server = await app.listen(0);
  });
  afterAll(async () => {
    await server.close();
  });

  it('Create and list custom category', async () => {
    const token = await login(server);

    const created = await request(server)
      .post('/api/categories')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Travel', color: '#00aaff', type: 'EXPENSE' })
      .expect(201);
    expect(created.body.id).toBeDefined();

    const list = await request(server)
      .get('/api/categories')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(list.body.find((c: any) => c.name === 'Travel')).toBeTruthy();
  });
});

