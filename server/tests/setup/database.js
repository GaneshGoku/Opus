import { afterAll, beforeAll } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import {
  connectDatabase,
  disconnectDatabase,
} from '../../src/config/database.js';
import { randomBytes } from 'node:crypto';
export const config = {
  NODE_ENV: 'test',
  CLIENT_ORIGIN: 'http://127.0.0.1:5173',
  JWT_SECRET: randomBytes(48).toString('hex'),
  JWT_EXPIRES_IN: '8h',
};
export function useTestDatabase() {
  let mongo;
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await connectDatabase(mongo.getUri('opsdesk_test'));
  }, 300000);
  afterAll(async () => {
    await disconnectDatabase();
    await mongo?.stop();
  }, 30000);
}
