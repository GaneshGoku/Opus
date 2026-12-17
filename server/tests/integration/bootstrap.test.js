import { fileURLToPath } from 'node:url';
import { it, expect } from 'vitest';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { randomBytes } from 'node:crypto';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../../src/app.js';
import { config } from '../setup/database.js';
import {
  connectDatabase,
  disconnectDatabase,
} from '../../src/config/database.js';
import request from 'supertest';

const run = promisify(execFile);
const script = new URL('../../src/scripts/seed-admin.js', import.meta.url);

it('bootstraps one administrator in isolation and refuses a second run', async () => {
  const mongo = await MongoMemoryServer.create();
  try {
    const env = {
      ...process.env,
      NODE_ENV: 'development',
      ADMIN_EMAIL: 'admin@example.test',
      ADMIN_PASSWORD: randomBytes(20).toString('hex'),
      MONGODB_URI: mongo.getUri('opsdesk'),
    };
    const seed = () => run(process.execPath, [fileURLToPath(script)], { env });
    await seed();
    await expect(seed()).rejects.toMatchObject({ code: 1 });
    env.NODE_ENV = 'production';
    await expect(seed()).rejects.toMatchObject({ code: 1 });
    await connectDatabase(env.MONGODB_URI);
    const agent = request.agent(createApp(config));
    await agent
      .post('/api/v1/auth/login')
      .set('Origin', config.CLIENT_ORIGIN)
      .send({ email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD })
      .expect(200);
    const users = await agent.get('/api/v1/users').expect(200);
    expect(users.body.data).toHaveLength(1);
    expect(users.body.data[0].role).toBe('ADMIN');
    const demo = () =>
      run(process.execPath, [fileURLToPath(script), '--demo'], { env });
    await expect(demo()).rejects.toMatchObject({ code: 1 });
    env.NODE_ENV = 'development';
    await demo();
    await expect(demo()).rejects.toMatchObject({ code: 1 });
    expect(
      (await agent.get('/api/v1/users').expect(200)).body.data,
    ).toHaveLength(4);
    expect(
      (await agent.get('/api/v1/services').expect(200)).body.data,
    ).toHaveLength(5);
    const { body } = await agent.get('/api/v1/dashboard/summary').expect(200);
    expect(body.data).toMatchObject({
      total: 20,
      active: 8,
      critical: 2,
      resolved: 12,
    });
  } finally {
    await disconnectDatabase();
    await mongo.stop();
  }
}, 300000);
