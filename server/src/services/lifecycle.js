import { transitions } from '../../../shared/incidents.js';
import { HttpError } from '../middleware/errors.js';

export function transition(incident, { status, resolutionSummary }, user) {
  const previousValue = incident.status;
  if (
    user.role !== 'ADMIN' &&
    (previousValue === 'CLOSED' || incident.assignedTo?.toString() !== user.id)
  ) {
    throw new HttpError(
      403,
      'Only the assignee or an administrator may change status. Only administrators may reopen closed incidents.',
    );
  }
  if (!transitions[previousValue].includes(status))
    throw new HttpError(409, 'Invalid status transition');
  const event = {
    field: 'status',
    previousValue,
    newValue: status,
    action: 'STATUS_CHANGED',
    message: `Status changed from ${previousValue} to ${status}`,
  };
  const now = new Date();
  if (status === 'RESOLVED') {
    incident.resolutionSummary = resolutionSummary;
    incident.resolvedAt = now;
    event.action = 'INCIDENT_RESOLVED';
    event.resolutionSummary = resolutionSummary;
  } else if (status === 'CLOSED') {
    incident.closedAt = now;
  } else if (['RESOLVED', 'CLOSED'].includes(previousValue)) {
    incident.resolutionSummary = null;
    incident.resolvedAt = null;
    incident.closedAt = null;
    event.action = 'INCIDENT_REOPENED';
  }
  incident.status = status;
  return event;
}
