import request from 'supertest';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/modules/app.module';
import { io as Client } from 'socket.io-client';

async function login(server: any) {
  await request(server)
    .post('/api/auth/register')
    .send({ firstName: 'N', lastName: 'User', email: 'n@example.com', password: 'secret123' });
  const res = await request(server)
    .post('/api/auth/login')
    .send({ email: 'n@example.com', password: 'secret123' })
    .expect(200);
  return res.body.accessToken as string;
}

describe('Notifications Gateway E2E', () => {
  let server: any;
  let address: string;
  beforeAll(async () => {
    const app = await NestFactory.create(AppModule);
    app.setGlobalPrefix('api');
    server = await app.listen(0);
    const addr = server.address();
    address = typeof addr === 'string' ? addr : `http://127.0.0.1:${addr.port}`;
  });
  afterAll(async () => {
    await server.close();
  });

  it('connects and receives budget_alert', async () => {
    const token = await login(server);
    const client = Client(`${address}/ws`, { auth: { token } });

    const received: any[] = [];
    await new Promise<void>((resolve, reject) => {
      const to = setTimeout(() => reject(new Error('timeout')), 4000);
      client.on('connect', async () => {
        client.on('budget_alert', (msg: any) => {
          received.push(msg);
          clearTimeout(to);
          resolve();
        });
        // Trigger server-side emit via HTTP endpoint
        await request(server)
          .post('/api/notifications/emit')
          .set('Authorization', `Bearer ${token}`)
          .send({ type: 'budget_alert', payload: { demo: true } });
      });
    });

    expect(received.length).toBeGreaterThanOrEqual(1);
    client.close();
  });
});

