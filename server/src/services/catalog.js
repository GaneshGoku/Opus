import { Service } from '../models/Service.js';
import { checkRevision } from './revisions.js';
import { withIncidentCounts } from './analytics.js';
import { User } from '../models/User.js';
import { HttpError } from '../middleware/errors.js';

export async function checkUser(id, session = null) {
  if (id && !(await User.exists({ _id: id, isActive: true }).session(session)))
    throw new HttpError(400, 'Select an active team member');
}
export async function checkService(id, session = null) {
  if (!(await Service.exists({ _id: id, isArchived: false }).session(session)))
    throw new HttpError(400, 'Select an active service');
}
export async function listServices() {
  const records = await Service.find({ isArchived: false })
    .sort({ name: 1, _id: 1 })
    .populate('owner', 'name')
    .lean();
  return withIncidentCounts(records, 'service');
}
async function activeService(id) {
  const service = await Service.findOne({ _id: id, isArchived: false });
  if (!service) throw new HttpError(404, 'Service not found');
  return service;
}
export async function readService(id) {
  const service = await activeService(id);
  return service.populate('owner', 'name');
}
export async function createService(input) {
  await checkUser(input.owner);
  return Service.create(input);
}
export async function updateService(id, input, version) {
  const service = await activeService(id);
  checkRevision(service, version);
  await checkUser(input.owner);
  service.set(input);
  return service.save();
}
export async function archiveService(id, version) {
  const service = await activeService(id);
  checkRevision(service, version);
  service.isArchived = true;
  return service.save();
}
