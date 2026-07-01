import mongoose from 'mongoose';

const capturedRequestSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  method: { type: String, required: true, uppercase: true },
  url: { type: String, required: true },
  protocol: String,
  host: String,
  path: String,
  query: mongoose.Schema.Types.Mixed,
  headers: mongoose.Schema.Types.Mixed,
  cookies: mongoose.Schema.Types.Mixed,
  body: String,
  source: { type: String, enum: ['proxy', 'repeater', 'intruder', 'manual'], default: 'proxy' },
  tags: [String],
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true }
}, { timestamps: true });

capturedRequestSchema.index({ workspace: 1, createdAt: -1 });
capturedRequestSchema.index({ workspace: 1, project: 1, createdAt: -1 });
capturedRequestSchema.index({ method: 1, host: 1, createdAt: -1 });
capturedRequestSchema.index({ url: 'text', body: 'text' });

export const CapturedRequest = mongoose.model('CapturedRequest', capturedRequestSchema);
