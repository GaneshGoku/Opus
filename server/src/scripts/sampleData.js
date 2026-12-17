import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { Activity } from '../models/Activity.js';
import { Incident } from '../models/Incident.js';
import { Service } from '../models/Service.js';
import { User } from '../models/User.js';

const catalog = [
  [
    'Identity API',
    'PRODUCTION',
    'Session creation and single sign-on',
    'APPLICATION',
  ],
  ['Data cluster', 'PRODUCTION', 'Primary application data store', 'DATABASE'],
  [
    'Edge gateway',
    'PRODUCTION',
    'Routing and request authentication',
    'NETWORK',
  ],
  [
    'Notifications',
    'STAGING',
    'Email delivery and queue workers',
    'INFRASTRUCTURE',
  ],
  [
    'Web console',
    'DEVELOPMENT',
    'Browser-based operations console',
    'DEPLOYMENT',
  ],
];
const reports = [
  ['Sign-in requests timing out', 'CRITICAL', 'INVESTIGATING', 1],
  ['Replica lag above threshold', 'HIGH', 'OPEN', 2],
  [
    'Elevated gateway errors',
    'HIGH',
    'RESOLVED',
    4,
    'Rolled back the routing change.',
  ],
  ['Delivery queue backing up', 'MEDIUM', 'INVESTIGATING', 8],
  [
    'Console assets fail to load',
    'LOW',
    'CLOSED',
    18,
    'Published the missing asset bundle.',
  ],
  ['Session refresh returning 401', 'HIGH', 'OPEN', 26],
  [
    'Slow dashboard queries',
    'MEDIUM',
    'RESOLVED',
    47,
    'Restored the missing index.',
  ],
  ['Intermittent DNS failures', 'CRITICAL', 'OPEN', 50],
  [
    'Duplicate email notifications',
    'LOW',
    'RESOLVED',
    53,
    'Deduplicated queued delivery jobs.',
  ],
  ['Deployment blocked by build errors', 'MEDIUM', 'INVESTIGATING', 55],
  [
    'Token exchange latency spike',
    'MEDIUM',
    'CLOSED',
    58,
    'Scaled the authentication workers.',
  ],
  [
    'Connection pool exhausted',
    'CRITICAL',
    'RESOLVED',
    78,
    'Released idle database connections.',
  ],
  ['Regional request latency', 'HIGH', 'INVESTIGATING', 100],
  [
    'Worker health checks failing',
    'HIGH',
    'RESOLVED',
    104,
    'Replaced the unhealthy worker.',
  ],
  [
    'Stale navigation after deploy',
    'LOW',
    'CLOSED',
    126,
    'Invalidated cached navigation assets.',
  ],
  [
    'Password reset link expired early',
    'MEDIUM',
    'RESOLVED',
    128,
    'Corrected time drift across servers.',
  ],
  ['Backup job running late', 'LOW', 'OPEN', 131],
  [
    'Gateway route mismatch',
    'HIGH',
    'CLOSED',
    151,
    'Restored the previous route configuration.',
  ],
  [
    'Delayed receipt delivery',
    'MEDIUM',
    'CLOSED',
    170,
    'Replayed delayed queue messages.',
  ],
  [
    'Console release stalled',
    'HIGH',
    'RESOLVED',
    196,
    'Restarted the release job.',
  ],
];
const members = [
  ['Maya Patel', 'maya@example.test'],
  ['Jon Bell', 'jon@example.test'],
  ['Ana Silva', 'ana@example.test'],
];

export async function ensureSampleSpace(adminEmail) {
  const emails = members.map(([, email]) => email);
  if (
    emails.includes(adminEmail) ||
    (await User.exists({ email: { $in: emails } })) ||
    (await Service.exists({})) ||
    (await Incident.exists({})) ||
    (await Activity.exists({}))
  ) {
    throw new Error('Demo records would conflict with existing data.');
  }
}

export async function seedSamples(admin) {
  const people = [admin];
  for (const [name, email] of members) {
    const passwordHash = await bcrypt.hash(randomBytes(32).toString('hex'), 12);
    people.push(await User.create({ name, email, passwordHash }));
  }
  const services = await Service.create(
    catalog.map(([name, environment, description], i) => ({
      name,
      environment,
      description,
      owner: people[i % 4]._id,
    })),
  );
  const now = Date.now();
  for (const [
    index,
    [title, priority, status, hours, resolutionSummary],
  ] of reports.entries()) {
    const service = services[index % services.length];
    const reporter = people[(index + 2) % 4];
    const assigned = status === 'OPEN' ? null : people[index % 4]._id;
    const createdAt = new Date(now - hours * 3600000);
    const after = (minutes) => new Date(+createdAt + minutes * 60000);
    const resolvedAt = resolutionSummary ? after(22 + index * 5) : null;
    const closedAt = status === 'CLOSED' ? after(45 + index * 5) : null;
    const record = new Incident({
      title,
      description:
        title +
        '. Investigate the affected ' +
        service.name +
        ' and verify recovery before closing this report.',
      service: service._id,
      environment: service.environment,
      category: catalog[index % services.length][3],
      reportedBy: reporter._id,
      assignedTo: assigned,
      priority,
      status,
      resolutionSummary,
      resolvedAt,
      closedAt,
      createdAt,
      updatedAt: closedAt || resolvedAt || (assigned ? after(8) : createdAt),
    });
    await record.save({ timestamps: false });
    const events = [
      {
        action: 'INCIDENT_CREATED',
        message: 'Incident reported',
        performedBy: reporter._id,
        createdAt,
      },
    ];
    if (assigned)
      events.push({
        action: 'ASSIGNMENT_CHANGED',
        field: 'assignedTo',
        newValue: String(assigned),
        message: 'Assignee selected',
        performedBy: admin._id,
        createdAt: after(4),
      });
    const steps = [
      ['OPEN', 'INVESTIGATING', assigned && after(8), 'STATUS_CHANGED'],
      ['INVESTIGATING', 'RESOLVED', resolvedAt, 'INCIDENT_RESOLVED'],
      ['RESOLVED', 'CLOSED', closedAt, 'STATUS_CHANGED'],
    ];
    for (const [previousValue, newValue, time, action] of steps) {
      if (time)
        events.push({
          action,
          field: 'status',
          previousValue,
          newValue,
          message: 'Status changed from ' + previousValue + ' to ' + newValue,
          performedBy: assigned,
          createdAt: time,
          resolutionSummary:
            newValue === 'RESOLVED' ? resolutionSummary : undefined,
        });
    }
    await Activity.insertMany(
      events.map((event) => ({ ...event, incident: record._id })),
      { timestamps: false },
    );
  }
}
