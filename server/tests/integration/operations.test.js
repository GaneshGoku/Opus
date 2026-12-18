import { beforeAll, expect, it } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../../src/app.js';
import { config, useTestDatabase } from '../setup/database.js';
import { User } from '../../src/models/User.js';
import { Service } from '../../src/models/Service.js';
import { Incident } from '../../src/models/Incident.js';
import { Activity } from '../../src/models/Activity.js';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';

useTestDatabase();
const app = createApp(config);
const services = '/api/v1/services';
const incidents = '/api/v1/incidents';
const missing = '0'.repeat(24);
const baseService = { name: 'Authentication API', environment: 'PRODUCTION' };
let admin, reporter, assignee, inactive, base;

function client(user) {
  const token = jwt.sign({}, config.JWT_SECRET, {
    issuer: 'opsdesk',
    subject: user.id,
    expiresIn: '1h',
  });
  return {
    id: user.id,
    call(method, path, body) {
      const endpoint = request(app)[method](path);
      const req = endpoint
        .set('Origin', config.CLIENT_ORIGIN)
        .set('Cookie', 'opsdesk_session=' + token);
      return body ? req.send(body) : req;
    },
  };
}
beforeAll(async () => {
  await Promise.all(
    [User, Service, Incident, Activity].map((model) => model.init()),
  );
  const passwordHash = await bcrypt.hash(randomBytes(20).toString('hex'), 4);
  const accounts = await User.create(
    ['admin', 'reporter', 'assignee', 'inactive'].map((name) => ({
      name,
      email: name + '@example.test',
      passwordHash,
      role: name === 'admin' ? 'ADMIN' : 'MEMBER',
      isActive: name !== 'inactive',
    })),
  );
  [admin, reporter, assignee, inactive] = accounts.map(client);
  const service = await Service.create(baseService);
  base = {
    title: 'Authentication latency',
    description: 'Increased response times during sign in.',
    service: service.id,
    priority: 'HIGH',
    category: 'APPLICATION',
    environment: 'PRODUCTION',
  };
});
async function report(changes = {}, actor = reporter) {
  const { body } = await actor
    .call('post', incidents, { ...base, ...changes })
    .expect(201);
  return { ...body.data, url: incidents + '/' + body.data._id };
}

it('requires authentication for catalog and incident data', async () => {
  for (const path of [services, incidents])
    await request(app).get(path).expect(401);
});
it('allows members to read services but reserves writes for admins', async () => {
  const res = await reporter.call('get', services).expect(200);
  expect(res.body.data.some((item) => item._id === base.service)).toBe(true);
  const url = services + '/' + base.service;
  await reporter.call('get', url).expect(200);
  await reporter.call('post', services, baseService).expect(403);
  await reporter.call('patch', url, { name: 'Other' }).expect(403);
  await reporter.call('delete', url).expect(403);
});
it('validates service names, owner references and allowed fields', async () => {
  await admin
    .call('post', services, {
      ...baseService,
      name: '  authentication    API ',
    })
    .expect(409);
  for (const invalid of [
    { name: ' ' },
    { environment: 'QA' },
    { owner: inactive.id },
    { owner: missing },
    { isArchived: true },
    { description: 'x'.repeat(501) },
  ]) {
    await admin
      .call('post', services, { ...baseService, ...invalid })
      .expect(400);
  }
});
it('preserves historical service references and rejects new links after archive', async () => {
  const response = await admin
    .call('post', services, {
      ...baseService,
      name: '  Billing  API ',
      owner: assignee.id,
    })
    .expect(201);
  const service = response.body.data._id;
  expect(response.body.data.name).toBe('Billing API');
  const path = services + '/' + service;
  await admin
    .call('patch', path, { description: 'Billing backend', owner: null })
    .expect(200);
  const old = await report({ service });
  await admin.call('delete', path).expect(200);
  await reporter.call('get', path).expect(404);
  expect(
    (await reporter.call('get', services)).body.data.some(
      (row) => row._id === service,
    ),
  ).toBe(false);
  await reporter.call('post', incidents, { ...base, service }).expect(400);
  const other = await report();
  await reporter.call('patch', other.url, { service }).expect(400);
  const history = await reporter.call('get', old.url).expect(200);
  expect(history.body.data.service).toMatchObject({
    _id: service,
    isArchived: true,
  });
});
it('generates distinct incident IDs under concurrent creation', async () => {
  const rows = await Promise.all(Array.from({ length: 6 }, () => report()));
  expect(new Set(rows.map((row) => row.incidentId)).size).toBe(6);
  expect(rows[0]).toMatchObject({
    reportedBy: reporter.id,
    status: 'OPEN',
    assignedTo: null,
  });
  expect(rows[0].incidentId).toMatch(/^INC-[0-9A-F]{16}$/);
});
it('rejects invalid reports, inactive assignees and mass assignment', async () => {
  for (const invalid of [
    { title: 'tiny' },
    { description: 'brief' },
    { priority: 'BAD' },
    { service: missing },
    { service: 'invalid' },
    { reportedBy: admin.id },
    { status: 'CLOSED' },
    { isArchived: true },
  ]) {
    await reporter.call('post', incidents, { ...base, ...invalid }).expect(400);
  }
  await reporter
    .call('post', incidents, { ...base, assignedTo: reporter.id })
    .expect(403);
  await admin
    .call('post', incidents, { ...base, assignedTo: inactive.id })
    .expect(400);
});
it('restricts edits to admins and the original reporter while open', async () => {
  const { url } = await report();
  await assignee
    .call('patch', url, { title: 'New incident title' })
    .expect(403);
  await reporter.call('patch', url, { priority: 'LOW' }).expect(400);
  await reporter.call('patch', url, {}).expect(400);
  const edit = await reporter
    .call('patch', url, { title: 'New incident title', category: 'NETWORK' })
    .expect(200);
  expect(edit.body.data.title).toBe('New incident title');
  await admin
    .call('patch', url + '/status', { status: 'INVESTIGATING' })
    .expect(200);
  await reporter.call('patch', url, { title: 'Another change' }).expect(403);
  await admin.call('patch', url, { title: 'Another change' }).expect(200);
  const history = await reporter.call('get', url + '/activities').expect(200);
  expect(history.body.data[1]).toMatchObject({
    action: 'INCIDENT_UPDATED',
    field: 'title',
    previousValue: base.title,
    newValue: 'New incident title',
    performedBy: { _id: reporter.id },
  });
});
it('only allows administrators to prioritize, assign or unassign', async () => {
  const { url } = await report();
  await reporter
    .call('patch', url + '/priority', { priority: 'CRITICAL' })
    .expect(403);
  await reporter
    .call('patch', url + '/assign', { assignedTo: assignee.id })
    .expect(403);
  await admin
    .call('patch', url + '/assign', { assignedTo: inactive.id })
    .expect(400);
  await admin
    .call('patch', url + '/assign', { assignedTo: assignee.id })
    .expect(200);
  await admin
    .call('patch', url + '/priority', { priority: 'CRITICAL' })
    .expect(200);
  await admin
    .call('patch', url + '/priority', { priority: 'CRITICAL' })
    .expect(409);
  const { body } = await reporter.call('get', url).expect(200);
  expect(body.data).toMatchObject({
    priority: 'CRITICAL',
    assignedTo: { _id: assignee.id, name: 'assignee' },
  });
  expect(body.data.assignedTo.email).toBeUndefined();
  await admin.call('patch', url + '/assign', { assignedTo: null }).expect(200);
  await assignee
    .call('patch', url + '/status', { status: 'INVESTIGATING' })
    .expect(403);
});
it('enforces transitions, summary requirements, timestamps and reopening history', async () => {
  const { url } = await report({ assignedTo: assignee.id }, admin);
  const change = (status, resolutionSummary, actor = assignee) =>
    actor.call('patch', url + '/status', { status, resolutionSummary });
  await change('INVESTIGATING', undefined, reporter).expect(403);
  await change('CLOSED').expect(409);
  await change('RESOLVED', 'No investigation').expect(409);
  await change('INVESTIGATING').expect(200);
  await change('OPEN').expect(200);
  await change('INVESTIGATING').expect(200);
  await change('RESOLVED').expect(400);
  await change('RESOLVED', '  ').expect(400);
  const resolved = await change('RESOLVED', 'Restarted worker').expect(200);
  expect(Date.parse(resolved.body.data.resolvedAt)).toBeGreaterThan(0);
  const back = await change('INVESTIGATING').expect(200);
  expect(back.body.data).toMatchObject({
    resolutionSummary: null,
    resolvedAt: null,
  });
  await change('RESOLVED', 'Fixed configuration').expect(200);
  const closed = await change('CLOSED').expect(200);
  expect(closed.body.data.closedAt).toBeTruthy();
  await change('OPEN').expect(403);
  const reopened = await change('OPEN', undefined, admin).expect(200);
  expect(reopened.body.data).toMatchObject({
    status: 'OPEN',
    closedAt: null,
    resolutionSummary: null,
    resolvedAt: null,
  });
  const history = await assignee.call('get', url + '/activities').expect(200);
  const events = history.body.data.filter((item) => item.field === 'status');
  expect(events.map((item) => item.newValue)).toEqual([
    'INVESTIGATING',
    'OPEN',
    'INVESTIGATING',
    'RESOLVED',
    'INVESTIGATING',
    'RESOLVED',
    'CLOSED',
    'OPEN',
  ]);
  expect(
    events
      .filter((item) => item.action === 'INCIDENT_RESOLVED')
      .map((item) => item.resolutionSummary),
  ).toEqual(['Restarted worker', 'Fixed configuration']);
  await admin
    .call('post', url + '/activities', { message: 'forged' })
    .expect(404);
});
it('archives without erasing data or allowing further modifications', async () => {
  const { url, incidentId } = await report();
  await reporter.call('delete', url).expect(403);
  const res = await admin.call('delete', url).expect(200);
  expect(res.body.data).toMatchObject({
    isArchived: true,
    archivedBy: admin.id,
  });
  expect(res.body.data.archivedAt).toBeTruthy();
  await reporter.call('get', url).expect(404);
  await reporter.call('get', url + '/activities').expect(404);
  await admin.call('get', url).expect(200);
  await admin.call('patch', url, { title: 'Changed title' }).expect(404);
  const history = await admin.call('get', url + '/activities').expect(200);
  expect(history.body.data.at(-1).action).toBe('INCIDENT_ARCHIVED');
  const listing = await admin
    .call('get', incidents)
    .query({ search: incidentId })
    .expect(200);
  expect(listing.body.pagination.total).toBe(0);
});
it('escapes search and combines filters with stable server-side pagination and severity order', async () => {
  const common = {
    title: 'Proxy .* [us] latency',
    category: 'NETWORK',
    environment: 'STAGING',
    assignedTo: assignee.id,
  };
  const rows = [];
  for (const priority of ['LOW', 'CRITICAL', 'MEDIUM', 'HIGH'])
    rows.push(await report({ ...common, priority }, admin));
  const query = {
    search: '.* [US]',
    category: 'NETWORK',
    environment: 'STAGING',
    assignedTo: assignee.id,
    status: 'OPEN',
    service: base.service,
    limit: 2,
    sortBy: 'priority',
    sortOrder: 'desc',
  };
  const list = async (options) =>
    (await reporter.call('get', incidents).query(options).expect(200)).body;
  const first = await list(query);
  expect(first.pagination).toEqual({
    page: 1,
    limit: 2,
    total: 4,
    totalPages: 2,
  });
  expect(first.data.map((row) => row.priority)).toEqual(['CRITICAL', 'HIGH']);
  expect(
    (await list({ ...query, page: 2 })).data.map((row) => row.priority),
  ).toEqual(['MEDIUM', 'LOW']);
  expect((await list({ ...query, priority: 'LOW' })).pagination.total).toBe(1);
  expect(
    (await list({ search: rows[0].incidentId.toLowerCase() })).data[0]._id,
  ).toBe(rows[0]._id);
  expect((await list({ search: '.*' })).pagination.total).toBe(4);
  const tied = { ...query, sortBy: 'title' };
  const ids = [
    ...(await list(tied)).data,
    ...(await list({ ...tied, page: 2 })).data,
  ].map((row) => row._id);
  expect(ids).toEqual(
    rows
      .map((row) => row._id)
      .sort()
      .reverse(),
  );
});
it('rejects unknown filters, invalid page values and malformed IDs', async () => {
  for (const query of [
    { page: 0 },
    { limit: 101 },
    { limit: '1.2' },
    { status: 'bad' },
    { sortBy: 'passwordHash' },
    { sortOrder: 'sideways' },
    { assignedTo: 'bad' },
    { isArchived: 'true' },
    { search: ['one', 'two'] },
  ]) {
    await reporter.call('get', incidents).query(query).expect(400);
  }
  await reporter.call('get', incidents + '/invalid').expect(400);
  await reporter.call('get', incidents + '/' + missing).expect(404);
});
it('accepts only one competing change to the same status', async () => {
  const { url } = await report();
  const results = await Promise.all(
    [1, 2].map(() =>
      admin.call('patch', url + '/status', { status: 'INVESTIGATING' }),
    ),
  );
  expect(results.map((result) => result.status).sort()).toEqual([200, 409]);
  const history = await admin.call('get', url + '/activities');
  expect(
    history.body.data.filter((event) => event.field === 'status'),
  ).toHaveLength(1);
});

it('prevents a stale edit from overwriting a newer incident or adding a false history entry', async () => {
  const { url } = await report();
  const version = (await reporter.call('get', url)).body.data.__v;
  expect(version).toBe(0);
  await reporter
    .call('patch', url, { title: 'Latest title' })
    .set('X-Record-Version', '0')
    .expect(200);
  await reporter
    .call('patch', url, { title: 'Stale title' })
    .set('X-Record-Version', '0')
    .expect(409);
  await admin.call('delete', url).set('X-Record-Version', '0').expect(409);
  expect((await reporter.call('get', url)).body.data.title).toBe(
    'Latest title',
  );
  expect(
    (await reporter.call('get', url + '/activities')).body.data,
  ).toHaveLength(2);
});
it('rejects invalid or outdated service revisions without archiving the service', async () => {
  const created = await admin
    .call('post', services, { ...baseService, name: 'Revision test' })
    .expect(201);
  const url = services + '/' + created.body.data._id;
  await admin
    .call('patch', url, { description: 'New details' })
    .set('X-Record-Version', '0')
    .expect(200);
  await admin
    .call('patch', url, { name: 'Old details' })
    .set('X-Record-Version', '0')
    .expect(409);
  await admin
    .call('delete', url)
    .set('X-Record-Version', 'invalid')
    .expect(400);
  await admin.call('delete', url).set('X-Record-Version', '0').expect(409);
  expect((await admin.call('get', url)).body.data.description).toBe(
    'New details',
  );
});

it('paginates unassigned incidents and combines priority with assignment', async () => {
  const search = 'Queue ownership regression';
  const first = await report({ title: search + ' A', priority: 'HIGH' });
  const second = await report({ title: search + ' B', priority: 'LOW' });
  const owned = await report(
    { title: search + ' C', assignedTo: assignee.id },
    admin,
  );
  const list = async (extra = {}) =>
    (
      await reporter
        .call('get', incidents)
        .query({
          search,
          assignedTo: 'unassigned',
          sortBy: 'title',
          sortOrder: 'asc',
          limit: 1,
          ...extra,
        })
        .expect(200)
    ).body;
  const result = await list();
  expect(result.pagination).toEqual({
    page: 1,
    total: 2,
    limit: 1,
    totalPages: 2,
  });
  expect(result.data[0]._id).toBe(first._id);
  expect((await list({ page: 2 })).data[0]._id).toBe(second._id);
  expect((await list({ priority: 'HIGH' })).pagination.total).toBe(1);
  expect((await list({ assignedTo: assignee.id })).data[0]._id).toBe(owned._id);
  const empty = await list({ priority: 'CRITICAL' });
  expect(empty.data).toEqual([]);
  expect(empty.pagination.total).toBe(0);
});
