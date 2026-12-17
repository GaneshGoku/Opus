export const environments = ['PRODUCTION', 'STAGING', 'DEVELOPMENT'];
export const priorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
export const categories = [
  'APPLICATION',
  'DATABASE',
  'NETWORK',
  'INFRASTRUCTURE',
  'DEPLOYMENT',
  'SECURITY',
  'OTHER',
];
export const transitions = {
  OPEN: ['INVESTIGATING'],
  INVESTIGATING: ['OPEN', 'RESOLVED'],
  RESOLVED: ['INVESTIGATING', 'CLOSED'],
  CLOSED: ['OPEN'],
};
export const statuses = Object.keys(transitions);
