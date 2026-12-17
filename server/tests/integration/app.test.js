import { it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { config, useTestDatabase } from '../setup/database.js';
useTestDatabase();
const app = createApp(config);
const health = '/api/v1/health';
it('pings MongoDB without exposing configuration', async () => {
  const response = await request(app)
    .get(health)
    .set('Origin', config.CLIENT_ORIGIN)
    .expect('access-control-allow-origin', config.CLIENT_ORIGIN)
    .expect('access-control-allow-credentials', 'true')
    .expect('x-content-type-options', 'nosniff')
    .expect(200);
  expect(response.headers['x-powered-by']).toBeUndefined();
  expect(response.body.data).toEqual({ status: 'ok' });
});
it('returns a JSON error for unknown API routes', async () => {
  await request(app)
    .get('/api/v1/missing')
    .expect(404, { success: false, message: 'Route not found', errors: [] });
});
it('blocks foreign origins', async () => {
  await request(app)
    .get(health)
    .set('Origin', 'https://example.org')
    .expect(403);
});
it('requires origin on writes', async () => {
  await request(app).post('/api/v1/missing').expect(403);
});
it('rejects malformed JSON without reflecting it', async () => {
  const res = await request(app)
    .post(health)
    .set('Origin', config.CLIENT_ORIGIN)
    .type('json')
    .send('{"sensitive":')
    .expect(400);
  expect(res.text).not.toContain('sensitive');
});
it('limits JSON size', async () => {
  await request(app)
    .post(health)
    .set('Origin', config.CLIENT_ORIGIN)
    .send({ value: 'a'.repeat(65536) })
    .expect(413);
});
