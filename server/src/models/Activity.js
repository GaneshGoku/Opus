import mongoose from 'mongoose';
const schema = new mongoose.Schema(
  {
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Incident',
      required: true,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'INCIDENT_CREATED',
        'INCIDENT_UPDATED',
        'STATUS_CHANGED',
        'PRIORITY_CHANGED',
        'ASSIGNMENT_CHANGED',
        'INCIDENT_RESOLVED',
        'INCIDENT_REOPENED',
        'INCIDENT_ARCHIVED',
      ],
    },
    field: String,
    previousValue: String,
    newValue: String,
    resolutionSummary: String,
    message: { type: String, required: true },
  },
  { timestamps: { updatedAt: false }, versionKey: false },
);
schema.index({ incident: 1, createdAt: 1, _id: 1 });
export const Activity = mongoose.model('Activity', schema);
