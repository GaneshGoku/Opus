import mongoose from 'mongoose';
import { randomBytes } from 'node:crypto';
import {
  categories,
  environments,
  priorities,
  statuses,
} from '../../../shared/incidents.js';

const objectId = mongoose.Schema.Types.ObjectId;
const schema = new mongoose.Schema(
  {
    incidentId: {
      type: String,
      unique: true,
      required: true,
      immutable: true,
      default: () => 'INC-' + randomBytes(8).toString('hex').toUpperCase(),
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },
    priority: { type: String, required: true, enum: priorities, index: true },
    status: {
      type: String,
      required: true,
      enum: statuses,
      default: 'OPEN',
      index: true,
    },
    category: { type: String, required: true, enum: categories },
    environment: { type: String, required: true, enum: environments },
    service: { type: objectId, ref: 'Service', required: true, index: true },
    reportedBy: {
      type: objectId,
      ref: 'User',
      required: true,
      immutable: true,
    },
    assignedTo: { type: objectId, ref: 'User', default: null, index: true },
    resolutionSummary: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: null,
      required() {
        return ['RESOLVED', 'CLOSED'].includes(this.status);
      },
    },
    resolvedAt: { type: Date, default: null },
    closedAt: { type: Date, default: null },
    isArchived: { type: Boolean, default: false },
    archivedAt: { type: Date, default: null },
    archivedBy: { type: objectId, ref: 'User', default: null },
  },
  { timestamps: true, optimisticConcurrency: true },
);
schema.index({ isArchived: 1, createdAt: -1, _id: -1 });
export const Incident = mongoose.model('Incident', schema);
