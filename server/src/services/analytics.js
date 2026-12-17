import { Incident } from '../models/Incident.js';
import { statuses, priorities } from '../../../shared/incidents.js';

const active = { $in: ['$status', ['OPEN', 'INVESTIGATING']] };
const resolved = { $in: ['$status', ['RESOLVED', 'CLOSED']] };
const countIf = (condition) => ({ $sum: { $cond: [condition, 1, 0] } });

export async function withIncidentCounts(records, field) {
  const rows = await Incident.aggregate([
    { $match: { isArchived: false, [field]: { $ne: null } } },
    {
      $group: { _id: '$' + field, total: { $sum: 1 }, active: countIf(active) },
    },
  ]);
  const counts = new Map(rows.map((row) => [String(row._id), row]));
  return records.map((record) => {
    const count = counts.get(String(record._id));
    return {
      ...record,
      incidentCount: count?.total ?? 0,
      activeIncidentCount: count?.active ?? 0,
    };
  });
}

function distribution(keys, rows) {
  return Object.fromEntries(
    keys.map((key) => [key, rows.find((row) => row._id === key)?.count ?? 0]),
  );
}

export async function summary(days) {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - days + 1);
  const [results] = await Incident.aggregate([
    { $match: { isArchived: false } },
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              active: countIf(active),
              resolved: countIf(resolved),
              critical: countIf({
                $and: [active, { $eq: ['$priority', 'CRITICAL'] }],
              }),
              meanResolutionMs: {
                $avg: {
                  $cond: [
                    resolved,
                    { $subtract: ['$resolvedAt', '$createdAt'] },
                    null,
                  ],
                },
              },
            },
          },
        ],
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
        trends: [
          { $match: { createdAt: { $gte: start } } },
          {
            $group: {
              _id: {
                $dateToString: { date: '$createdAt', format: '%Y-%m-%d' },
              },
              count: { $sum: 1 },
            },
          },
        ],
      },
    },
  ]);
  const totals = results.totals[0];
  const trend = Array.from({ length: days }, (_, index) => {
    const date = new Date(start.getTime() + index * 86400000)
      .toISOString()
      .slice(0, 10);
    return {
      date,
      count: results.trends.find((row) => row._id === date)?.count ?? 0,
    };
  });
  return {
    total: totals?.total ?? 0,
    active: totals?.active ?? 0,
    resolved: totals?.resolved ?? 0,
    critical: totals?.critical ?? 0,
    meanResolutionMs: totals?.meanResolutionMs ?? null,
    status: distribution(statuses, results.byStatus),
    priority: distribution(priorities, results.byPriority),
    trend,
  };
}
