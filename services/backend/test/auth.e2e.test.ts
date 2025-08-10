import request from 'supertest';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/modules/app.module';

describe('Auth E2E', () => {
  let server: any;

  beforeAll(async () => {
    const app = await NestFactory.create(AppModule);
    app.setGlobalPrefix('api');
    server = await app.listen(0);
  });

  afterAll(async () => {
    await server.close();
  });

  it('register, login, refresh', async () => {
    const reg = await request(server)
      .post('/api/auth/register')
      .send({ firstName: 'T', lastName: 'U', email: 'e2e@example.com', password: 'secret123' })
      .expect(201);
    expect(reg.body.accessToken).toBeDefined();
    expect(reg.body.refreshToken).toBeDefined();

    const login = await request(server)
      .post('/api/auth/login')
      .send({ email: 'e2e@example.com', password: 'secret123' })
      .expect(200);
    expect(login.body.accessToken).toBeDefined();
    expect(login.body.refreshToken).toBeDefined();

    const refresh = await request(server)
      .post('/api/auth/refresh')
      .send({ refreshToken: login.body.refreshToken })
      .expect(200);
    expect(refresh.body.accessToken).toBeDefined();
  });
});
