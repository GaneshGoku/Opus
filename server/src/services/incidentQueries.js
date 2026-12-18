import mongoose from 'mongoose';
import { Incident } from '../models/Incident.js';
import { Activity } from '../models/Activity.js';
import { priorities } from '../../../shared/incidents.js';
import { HttpError } from '../middleware/errors.js';

const references = [
  { path: 'service', select: 'name environment isArchived' },
  { path: 'reportedBy', select: 'name' },
  { path: 'assignedTo', select: 'name' },
];

export async function listIncidents({
  page,
  limit,
  search,
  sortBy,
  sortOrder,
  ...filters
}) {
  const match = { ...filters, isArchived: false };
  if (filters.assignedTo === 'unassigned') match.assignedTo = null;
  // Aggregation does not cast string IDs like a Mongoose find query does.
  for (const key of ['service', 'assignedTo']) {
    if (filters[key] && filters[key] !== 'unassigned')
      match[key] = new mongoose.Types.ObjectId(filters[key]);
  }
  if (search) {
    const literal = new RegExp(RegExp.escape(search), 'i');
    match.$or = [{ title: literal }, { incidentId: literal }];
  }
  const direction = sortOrder === 'asc' ? 1 : -1;
  const byPriority = sortBy === 'priority';
  const pipeline = [{ $match: match }];
  if (byPriority)
    pipeline.push({
      $set: { priorityRank: { $indexOfArray: [priorities, '$priority'] } },
    });
  pipeline.push(
    {
      $sort: {
        [byPriority ? 'priorityRank' : sortBy]: direction,
        _id: direction,
      },
    },
    { $skip: (page - 1) * limit },
    { $limit: limit },
    {
      $project: {
        __v: 0,
        priorityRank: 0,
        description: 0,
        resolutionSummary: 0,
      },
    },
  );
  const [rows, total] = await Promise.all([
    Incident.aggregate(pipeline),
    Incident.countDocuments(match),
  ]);
  return {
    data: await Incident.populate(rows, references),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function readIncident(id, user) {
  const filter =
    user.role === 'ADMIN' ? { _id: id } : { _id: id, isArchived: false };
  const record = await Incident.findOne(filter).populate(references);
  if (!record) throw new HttpError(404, 'Incident not found');
  return record;
}

export async function timeline(id, user) {
  await readIncident(id, user);
  return Activity.find({ incident: id })
    .sort({ createdAt: 1, _id: 1 })
    .populate('performedBy', 'name');
}
