import { it, expect } from 'vitest';
import { parseEnv } from '../../src/config/env.js';
import { randomBytes } from 'node:crypto';
const env = {
  MONGODB_URI: 'mongodb://127.0.0.1:27017/opsdesk',
  CLIENT_ORIGIN: 'http://127.0.0.1:5173',
  JWT_SECRET: randomBytes(48).toString('hex'),
};
it('loads defaults', () =>
  expect(parseEnv(env)).toMatchObject({
    NODE_ENV: 'development',
    PORT: 5000,
    JWT_EXPIRES_IN: '8h',
  }));
it.each([
  ['PORT', '0'],
  ['PORT', '65536'],
  ['JWT_SECRET', 'short'],
  ['JWT_EXPIRES_IN', '0h'],
  ['MONGODB_URI', 'mongodb://host'],
  ['CLIENT_ORIGIN', 'https://example.org/path'],
  ['NODE_ENV', 'invalid'],
])('rejects invalid %s', (field, value) => {
  expect(() => parseEnv({ ...env, [field]: value })).toThrow(field);
});
it('requires HTTPS client origin in production', () =>
  expect(() => parseEnv({ ...env, NODE_ENV: 'production' })).toThrow(
    'CLIENT_ORIGIN',
  ));
it('never prints invalid secrets', () =>
  expect(() => parseEnv({ ...env, JWT_SECRET: 'sensitive' })).toThrow(
    /^Missing or invalid configuration: JWT_SECRET$/,
  ));
