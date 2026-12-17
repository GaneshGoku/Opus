import { existsSync } from 'node:fs';
import { startLocalDatabase } from './local-db.js';
import { randomBytes } from 'node:crypto';

import { start } from '../server.js';

// Explicit configuration always takes precedence over the local development database.
if (
  existsSync('.env') ||
  process.env.MONGODB_URI ||
  (process.env.NODE_ENV && process.env.NODE_ENV !== 'development')
) {
  await import('../start.js');
} else {
  const mongo = await startLocalDatabase();
  await start(
    {
      ...process.env,
      NODE_ENV: 'development',
      CLIENT_ORIGIN: process.env.CLIENT_ORIGIN ?? 'http://127.0.0.1:5173',
      JWT_SECRET: process.env.JWT_SECRET ?? randomBytes(48).toString('hex'),
      MONGODB_URI: mongo.getUri('opsdesk'),
    },
    () => mongo.stop({ doCleanup: false }),
  );
}
