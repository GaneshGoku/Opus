import { expect, it, vi } from 'vitest';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import {
  connectDatabase,
  disconnectDatabase,
} from '../../src/config/database.js';
import { Incident } from '../../src/models/Incident.js';
import { Activity } from '../../src/models/Activity.js';
import { Service } from '../../src/models/Service.js';
import { User } from '../../src/models/User.js';
import {
  createIncident,
  modifyIncident,
} from '../../src/services/incidentWrites.js';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';

it('commits history with the incident and rolls back a failed audit write on a replica set', async () => {
  const replica = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  try {
    await connectDatabase(replica.getUri('opsdesk_transactions'));
    await Promise.all(
      [Incident, Activity, User, Service].map((model) => model.init()),
    );
    const user = await User.create({
      name: 'Test Admin',
      role: 'ADMIN',
      email: 'admin@example.test',
      passwordHash: await bcrypt.hash(randomBytes(20).toString('hex'), 4),
    });
    const service = await Service.create({
      name: 'Notification API',
      environment: 'STAGING',
    });
    const incident = await createIncident(
      {
        title: 'Push delivery delayed',
        description: 'Push queue is backing up',
        category: 'APPLICATION',
        environment: 'STAGING',
        priority: 'MEDIUM',
        service: service.id,
      },
      user,
    );
    expect(await Activity.countDocuments({ incident: incident.id })).toBe(1);
    const failure = new Error('Simulated history failure');
    vi.spyOn(Activity, 'insertMany').mockRejectedValueOnce(failure);
    await expect(
      modifyIncident(incident.id, user, 'priority', { priority: 'CRITICAL' }),
    ).rejects.toThrow(failure.message);
    expect((await Incident.findById(incident.id)).priority).toBe('MEDIUM');
    expect(await Activity.countDocuments({ incident: incident.id })).toBe(1);
  } finally {
    vi.restoreAllMocks();
    await disconnectDatabase();
    await replica.stop();
  }
}, 300000);
