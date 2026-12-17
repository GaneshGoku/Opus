import { beforeAll, it, expect } from 'vitest';
import request from 'supertest';
import { randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { createApp } from '../../src/app.js';
import { User } from '../../src/models/User.js';
import { config, useTestDatabase } from '../setup/database.js';
useTestDatabase();
beforeAll(async () => {
  await User.init();
});
const app = createApp(config);
const post = (agent, path) =>
  agent.post('/api/v1/auth/' + path).set('Origin', config.CLIENT_ORIGIN);
const me = '/api/v1/auth/me';
const users = '/api/v1/users';
const password = randomBytes(24).toString('hex');
const account = { name: 'Demo Member', email: 'member@example.test', password };
async function register(email) {
  const agent = request.agent(app);
  const res = await post(agent, 'register')
    .send({ ...account, email })
    .expect(201);
  return { agent, id: res.body.data.id, res };
}
it('creates a member, protects the hash and sets a session cookie', async () => {
  const { agent, id, res } = await register('  Person@Example.test ');
  expect(res.body.data).toEqual({
    name: account.name,
    email: 'person@example.test',
    id,
    role: 'MEMBER',
  });
  expect(res.headers['set-cookie'][0]).toMatch(/HttpOnly; SameSite=Lax/);
  const stored = await User.findById(id).select('+passwordHash');
  expect(stored.passwordHash).toMatch(/^\$2[aby]\$12\$/);
  expect((await User.findById(id)).passwordHash).toBeUndefined();
  await agent.get(me).expect(200);
});
it('rejects duplicate normalized email', async () => {
  await register('duplicate@example.test');
  await post(request(app), 'register')
    .send({ ...account, email: 'DUPLICATE@example.test' })
    .expect(409);
});
it.each([
  { email: 'invalid' },
  { password: 'tiny' },
  { password: '💡'.repeat(19) },
  { role: 'ADMIN' },
  { isActive: false },
  { email: { $ne: null } },
  { name: ' ' },
])('rejects invalid registration %j', async (fields) => {
  await post(request(app), 'register')
    .send({ ...account, ...fields })
    .expect(400);
});
it('clears a session and supports signing back in', async () => {
  const email = 'session@example.test';
  const { agent } = await register(email);
  await post(agent, 'logout').expect(200);
  await agent.get(me).expect(401);
  const login = await post(agent, 'login')
    .send({ email, password })
    .expect(200);
  expect(login.body.data).not.toHaveProperty('passwordHash');
  await agent.get(me).expect(200);
});
it('returns the same response for unknown accounts and incorrect passwords', async () => {
  const email = 'login@example.test';
  await register(email);
  const wrong = await post(request(app), 'login')
    .send({ email, password: password + 'x' })
    .expect(401);
  const absent = await post(request(app), 'login')
    .send({ email: 'absent@example.test', password })
    .expect(401);
  expect(wrong.body).toEqual(absent.body);
});
it('denies absent, invalid and expired sessions', async () => {
  const { id } = await register('expiry@example.test');
  const expired = jwt.sign({}, config.JWT_SECRET, {
    issuer: 'opsdesk',
    subject: id,
    expiresIn: -1,
  });
  await request(app).get(me).expect(401);
  for (const value of ['invalid', expired])
    await request(app)
      .get(me)
      .set('Cookie', 'opsdesk_session=' + value)
      .expect(401);
});
it('checks current roles on every request and limits assignment fields', async () => {
  const { agent, id } = await register('roles@example.test');
  for (const path of [users, users + '/assignable', users + '/' + id])
    await agent.get(path).expect(403);
  await User.findByIdAndUpdate(id, { role: 'ADMIN' });
  const list = await agent.get(users).expect(200);
  expect(list.text).not.toContain('passwordHash');
  const options = await agent.get(users + '/assignable').expect(200);
  expect(options.body.data).toContainEqual({ _id: id, name: account.name });
  await agent.get(users + '/' + id).expect(200);
  await agent.get(users + '/invalid').expect(400);
  await agent.get(users + '/' + '0'.repeat(24)).expect(404);
});
it('blocks inactive users even with an existing cookie', async () => {
  const email = 'inactive@example.test';
  const { agent, id } = await register(email);
  await User.findByIdAndUpdate(id, { isActive: false });
  await agent.get(me).expect(401);
  await post(agent, 'login').send({ email, password }).expect(401);
});
it('rate limits repeated failed attempts', async () => {
  const limited = request(createApp(config));
  for (let i = 0; i < 15; i++)
    await post(limited, 'login').send({}).expect(400);
  await post(limited, 'login').send({}).expect(429);
});
it('sets Secure in production', async () => {
  const production = request(createApp({ ...config, NODE_ENV: 'production' }));
  const response = await post(production, 'register')
    .send({ ...account, email: 'secure@example.test' })
    .expect(201);
  expect(response.headers['set-cookie'][0]).toContain('Secure');
});
