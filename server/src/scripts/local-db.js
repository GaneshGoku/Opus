import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
export async function startLocalDatabase() {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const dbPath = resolve('.local/mongo');
  await mkdir(dbPath, { recursive: true });
  const mongo = await MongoMemoryServer.create({
    instance: { dbPath, ip: '127.0.0.1' },
  });
  console.log('Local development database: server/.local/mongo');
  return mongo;
}
