import { Incident } from '../models/Incident.js';
import { Activity } from '../models/Activity.js';
import { HttpError } from '../middleware/errors.js';
import { withDatabaseTransaction } from '../config/database.js';
import { checkService, checkUser } from './catalog.js';
import { transition } from './lifecycle.js';
import { checkRevision } from './revisions.js';

async function persist(incident, user, events, session) {
  if (!events.length) throw new HttpError(409, 'No incident changes');
  await incident.save({ session });
  try {
    await Activity.insertMany(
      events.map((event) => ({
        ...event,
        incident: incident._id,
        performedBy: user.id,
      })),
      { session, ordered: true },
    );
  } catch (error) {
    if (session) throw error;
    console.error('Activity write failed for incident', incident.incidentId);
    throw new HttpError(
      500,
      'Incident saved, but history was not fully recorded. Refresh before retrying.',
    );
  }
  return incident;
}

export function createIncident(input, user) {
  if (user.role !== 'ADMIN' && 'assignedTo' in input)
    throw new HttpError(403, 'Administrator access required');
  return withDatabaseTransaction(async (session) => {
    await checkService(input.service, session);
    await checkUser(input.assignedTo, session);
    const record = new Incident({ ...input, reportedBy: user.id });
    const events = [
      { action: 'INCIDENT_CREATED', message: 'Incident reported' },
    ];
    if (input.assignedTo)
      events.push({
        action: 'ASSIGNMENT_CHANGED',
        field: 'assignedTo',
        previousValue: null,
        newValue: input.assignedTo,
        message: 'Initial assignee selected',
      });
    return persist(record, user, events, session);
  });
}

function changeField(record, field, value, action, message) {
  const previousValue = record[field]?.toString() ?? null;
  if (previousValue === value) return null;
  record.set(field, value);
  return { action, field, previousValue, newValue: value, message };
}

async function edit(record, input, user, session) {
  if (
    user.role !== 'ADMIN' &&
    (record.reportedBy.toString() !== user.id || record.status !== 'OPEN')
  ) {
    throw new HttpError(403, 'Members may edit only their own open reports');
  }
  if (input.service && input.service !== record.service.toString())
    await checkService(input.service, session);
  return Object.entries(input)
    .map(([field, value]) =>
      changeField(record, field, value, 'INCIDENT_UPDATED', `Updated ${field}`),
    )
    .filter(Boolean);
}

export function modifyIncident(id, user, operation, input, version) {
  return withDatabaseTransaction(async (session) => {
    const record = await Incident.findOne({
      _id: id,
      isArchived: false,
    }).session(session);
    if (!record) throw new HttpError(404, 'Incident not found');
    checkRevision(record, version);
    if (operation === 'edit')
      return persist(
        record,
        user,
        await edit(record, input, user, session),
        session,
      );
    if (operation === 'status')
      return persist(record, user, [transition(record, input, user)], session);

    if (user.role !== 'ADMIN')
      throw new HttpError(403, 'Administrator access required');
    let event;
    switch (operation) {
      case 'priority':
        event = changeField(
          record,
          'priority',
          input.priority,
          'PRIORITY_CHANGED',
          `Priority changed to ${input.priority}`,
        );
        break;
      case 'assign':
        await checkUser(input.assignedTo, session);
        event = changeField(
          record,
          'assignedTo',
          input.assignedTo,
          'ASSIGNMENT_CHANGED',
          input.assignedTo ? 'Assignee changed' : 'Assignment removed',
        );
        break;
      case 'archive':
        record.set({
          isArchived: true,
          archivedAt: new Date(),
          archivedBy: user.id,
        });
        event = { action: 'INCIDENT_ARCHIVED', message: 'Incident archived' };
        break;
      default:
        throw new Error('Unknown incident operation');
    }
    return persist(record, user, event ? [event] : [], session);
  });
}
