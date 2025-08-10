import request from 'supertest';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/modules/app.module';

describe('Users E2E', () => {
  let server: any;
  beforeAll(async () => {
    const app = await NestFactory.create(AppModule);
    app.setGlobalPrefix('api');
    server = await app.listen(0);
  });
  afterAll(async () => {
    await server.close();
  });

  it('me and update me', async () => {
    await request(server)
      .post('/api/auth/register')
      .send({ firstName: 'Me', lastName: 'User', email: 'me@example.com', password: 'secret123' })
      .expect(201);
    const login = await request(server)
      .post('/api/auth/login')
      .send({ email: 'me@example.com', password: 'secret123' })
      .expect(200);
    const token = login.body.accessToken as string;
    const me = await request(server).get('/api/users/me').set('Authorization', `Bearer ${token}`).expect(200);
    expect(me.body.email).toBe('me@example.com');
    const updated = await request(server)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ currency: 'EUR' })
      .expect(200);
    expect(updated.body.currency).toBe('EUR');
  });
});
