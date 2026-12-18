import { z } from 'zod';
import {
  categories,
  environments,
  priorities,
  statuses,
} from '../../../shared/incidents.js';

const id = z
  .string()
  .regex(/^[a-f\d]{24}$/i, 'Expected a MongoDB ID')
  .toLowerCase();
export const params = z.strictObject({ id });
export const dashboard = z.strictObject({
  days: z.enum(['7', '30']).default('7').transform(Number),
});
const environment = z.enum(environments);
const priority = z.enum(priorities);
const category = z.enum(categories);
const status = z.enum(statuses);
const nonempty = (body) => Object.keys(body).length > 0;

export const newService = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .transform((value) => value.replace(/\s+/g, ' ')),
  description: z.string().trim().max(500).optional(),
  environment,
  owner: id.nullable().optional(),
});
export const editService = newService
  .partial()
  .refine(nonempty, 'No changes provided');
const fields = z.strictObject({
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().min(10).max(5000),
  service: id,
  category,
  environment,
});
export const newIncident = fields.extend({
  priority,
  assignedTo: id.nullable().optional(),
});
export const editIncident = fields
  .partial()
  .refine(nonempty, 'No changes provided');
export const setPriority = z.strictObject({ priority });
export const assign = z.strictObject({ assignedTo: id.nullable() });
export const setStatus = z
  .strictObject({
    status,
    resolutionSummary: z.string().trim().min(1).max(5000).optional(),
  })
  .refine(
    (data) =>
      (data.status === 'RESOLVED') === (data.resolutionSummary !== undefined),
    {
      path: ['resolutionSummary'],
      message: 'Provide a summary only when resolving an incident',
    },
  );

const positiveInt = (max) =>
  z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.number().int().max(max));
export const listing = z.strictObject({
  page: positiveInt(1000000).default(1),
  limit: positiveInt(100).default(10),
  search: z.string().trim().max(120).optional(),
  status: status.optional(),
  priority: priority.optional(),
  category: category.optional(),
  environment: environment.optional(),
  service: id.optional(),
  assignedTo: z.union([id, z.literal('unassigned')]).optional(),
  sortBy: z
    .enum([
      'createdAt',
      'updatedAt',
      'incidentId',
      'title',
      'status',
      'priority',
    ])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});
