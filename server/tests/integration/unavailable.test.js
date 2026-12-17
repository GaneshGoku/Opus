import request from 'supertest';
import { it } from 'vitest';
import { createApp } from '../../src/app.js';
import { config } from '../setup/database.js';
it('reports unavailable when disconnected', async () => {
  await request(createApp(config))
    .get('/api/v1/health')
    .expect(503, {
      success: false,
      message: 'Service unavailable',
      errors: [],
    });
});
