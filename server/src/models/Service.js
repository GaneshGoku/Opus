import mongoose from 'mongoose';
import { environments } from '../../../shared/incidents.js';
const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    environment: { type: String, enum: environments, required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true, optimisticConcurrency: true },
);

// Preserve the display name while enforcing case-insensitive uniqueness.
schema.index(
  { name: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } },
);
export const Service = mongoose.model('Service', schema);
