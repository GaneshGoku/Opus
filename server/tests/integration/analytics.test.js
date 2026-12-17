import { it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { config, useTestDatabase } from '../setup/database.js';
import { Incident } from '../../src/models/Incident.js';
import { Service } from '../../src/models/Service.js';
import { User } from '../../src/models/User.js';
import { randomBytes } from 'node:crypto';
import { modifyIncident } from '../../src/services/incidentWrites.js';

useTestDatabase();
const app = createApp(config);
const url = '/api/v1/dashboard/summary';
it('protects the summary', async () => {
  await request(app).get(url).expect(401);
});
it('aggregates current non-archived records, includes missing dates and drops reopened resolutions', async () => {
  const agent = request.agent(app);
  const result = await agent
    .post('/api/v1/auth/register')
    .set('Origin', config.CLIENT_ORIGIN)
    .send({
      email: 'ops@example.test',
      password: randomBytes(18).toString('hex'),
      name: 'Test User',
    })
    .expect(201);
  const id = result.body.data.id;
  await agent.get(url + '?days=10').expect(400);
  const empty = (await agent.get(url).expect(200)).body.data;
  expect(empty).toMatchObject({
    total: 0,
    active: 0,
    critical: 0,
    resolved: 0,
    meanResolutionMs: null,
  });
  expect(empty.trend).toHaveLength(7);
  expect(empty.trend.every((item) => item.count === 0)).toBe(true);
  const user = await User.findByIdAndUpdate(
    id,
    { role: 'ADMIN' },
    { returnDocument: 'after' },
  );
  const service = await Service.create({
    name: 'Test API',
    environment: 'PRODUCTION',
  });
  const createdAt = new Date(Date.now() - 86400000);
  const base = {
    title: 'Increased latency',
    description: 'Queries exceed 5 seconds',
    priority: 'CRITICAL',
    category: 'DATABASE',
    service: service.id,
    reportedBy: id,
    assignedTo: id,
    createdAt,
    environment: 'PRODUCTION',
  };
  const [resolved] = await Incident.create([
    {
      ...base,
      status: 'RESOLVED',
      resolutionSummary: 'Rollback',
      resolvedAt: new Date(+createdAt + 60000),
    },
    {
      ...base,
      status: 'CLOSED',
      resolutionSummary: 'Restart',
      resolvedAt: new Date(+createdAt + 180000),
      priority: 'LOW',
    },
    { ...base, status: 'INVESTIGATING', priority: 'MEDIUM' },
    base,
    { ...base, isArchived: true },
  ]);
  const data = (await agent.get(url + '?days=30').expect(200)).body.data;
  expect(data).toMatchObject({
    total: 4,
    active: 2,
    critical: 1,
    resolved: 2,
    meanResolutionMs: 120000,
    status: { OPEN: 1, INVESTIGATING: 1, RESOLVED: 1, CLOSED: 1 },
    priority: { HIGH: 0, CRITICAL: 2, MEDIUM: 1, LOW: 1 },
  });
  expect(data.trend).toHaveLength(30);
  expect(
    data.trend.find((row) => row.date === createdAt.toISOString().slice(0, 10))
      .count,
  ).toBe(4);
  for (const path of ['services', 'users']) {
    const { body } = await agent.get('/api/v1/' + path).expect(200);
    expect(body.data[0]).toMatchObject({
      incidentCount: 4,
      activeIncidentCount: 2,
    });
  }
  await modifyIncident(resolved.id, user, 'status', {
    status: 'INVESTIGATING',
  });
  expect((await agent.get(url).expect(200)).body.data).toMatchObject({
    active: 3,
    critical: 2,
    resolved: 1,
    meanResolutionMs: 180000,
  });
});
