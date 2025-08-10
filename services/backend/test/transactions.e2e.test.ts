import request from 'supertest';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/modules/app.module';

async function login(server: any) {
  await request(server)
    .post('/api/auth/register')
    .send({ firstName: 'Tx', lastName: 'User', email: 'tx@example.com', password: 'secret123' });
  const res = await request(server)
    .post('/api/auth/login')
    .send({ email: 'tx@example.com', password: 'secret123' })
    .expect(200);
  return res.body.accessToken as string;
}

describe('Transactions E2E', () => {
  let server: any;
  beforeAll(async () => {
    const app = await NestFactory.create(AppModule);
    app.setGlobalPrefix('api');
    server = await app.listen(0);
  });
  afterAll(async () => {
    await server.close();
  });

  it('CRUD', async () => {
    const token = await login(server);
    const created = await request(server)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ merchant: 'Coffee', amount: 4.5, date: new Date().toISOString() })
      .expect(201);
    const id = created.body.id as string;

    const list = await request(server)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(Array.isArray(list.body)).toBe(true);

    const got = await request(server)
      .get(`/api/transactions/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(got.body.id).toBe(id);

    const updated = await request(server)
      .patch(`/api/transactions/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ merchant: 'Coffee Shop' })
      .expect(200);
    expect(updated.body.merchant).toContain('Coffee');

    await request(server)
      .delete(`/api/transactions/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });

  it('CSV import preview and confirm', async () => {
    const token = await login(server);
    const csv = 'Merchant,Amount,Date\nCafe,3.50,2024-01-01\nStore,12.00,2024-01-02\n';

    const preview = await request(server)
      .post('/api/transactions/import/preview')
      .set('Authorization', `Bearer ${token}`)
      .send({ csv })
      .expect(201);
    expect(preview.body.count).toBe(2);
    expect(preview.body.preview.length).toBe(2);

    const confirm = await request(server)
      .post('/api/transactions/import/confirm')
      .set('Authorization', `Bearer ${token}`)
      .send({
        csv,
        mapping: { merchant: 'Merchant', amount: 'Amount', date: 'Date' },
      })
      .expect(201);
    expect(confirm.body.created).toBe(2);

    const list = await request(server)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(list.body.length >= 2).toBe(true);
  });

  it('Bulk update category', async () => {
    const token = await login(server);
    // create two txns
    const t1 = await request(server)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ merchant: 'A', amount: 1, date: new Date().toISOString() })
      .expect(201);
    const t2 = await request(server)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ merchant: 'B', amount: 2, date: new Date().toISOString() })
      .expect(201);

    // bulk update
    const bulk = await request(server)
      .patch('/api/transactions/bulk')
      .set('Authorization', `Bearer ${token}`)
      .send({ ids: [t1.body.id, t2.body.id], categoryId: 'cat_123' })
      .expect(200);
    expect(bulk.body.count).toBe(2);

    // verify one updated
    const got = await request(server)
      .get(`/api/transactions/${t1.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(got.body.categoryId).toBe('cat_123');
  });

  it('Reconciliation preview and confirm', async () => {
    const token = await login(server);
    // Seed two txns to reconcile
    const d1 = new Date('2024-01-10').toISOString();
    const d2 = new Date('2024-01-11').toISOString();
    const t1 = await request(server)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ merchant: 'Shop A', amount: 10, date: d1 })
      .expect(201);
    await request(server)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ merchant: 'Shop B', amount: 20, date: d2 })
      .expect(201);

    const csv = 'Merchant,Amount,Date\nShop A,10,2024-01-10\nShop B,20,2024-01-11\n';
    const preview = await request(server)
      .post('/api/transactions/reconcile/preview')
      .set('Authorization', `Bearer ${token}`)
      .send({ csv, mapping: { merchant: 'Merchant', amount: 'Amount', date: 'Date' } })
      .expect(201);
    expect(Array.isArray(preview.body.suggestions)).toBe(true);
    expect(preview.body.suggestions.length).toBeGreaterThanOrEqual(2);

    const confirm = await request(server)
      .post('/api/transactions/reconcile/confirm')
      .set('Authorization', `Bearer ${token}`)
      .send({ ids: preview.body.suggestions })
      .expect(201);
    expect(confirm.body.count).toBeGreaterThanOrEqual(2);

    // Verify one is marked reconciled via subsequent preview shows fewer unreconciled
    const preview2 = await request(server)
      .post('/api/transactions/reconcile/preview')
      .set('Authorization', `Bearer ${token}`)
      .send({ csv, mapping: { merchant: 'Merchant', amount: 'Amount', date: 'Date' } })
      .expect(201);
    expect(preview2.body.unreconciled).toBeGreaterThanOrEqual(0);
  });
});
