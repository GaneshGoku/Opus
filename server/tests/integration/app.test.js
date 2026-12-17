import { it } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
it('returns a JSON error for unknown API routes', async () => {
  await request(app)
    .get('/api/v1/missing')
    .expect(404, { success: false, message: 'Route not found', errors: [] });
});
