import mongoose from 'mongoose';

const findingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  severity: { type: String, enum: ['critical', 'high', 'medium', 'low', 'info'], default: 'info' },
  cvss: { type: Number, min: 0, max: 10 },
  cwe: String,
  owasp: String,
  description: String,
  impact: String,
  likelihood: { type: String, enum: ['high', 'medium', 'low'] },
  recommendation: String,
  reference: [String],
  status: { type: String, enum: ['open', 'confirmed', 'resolved', 'false_positive'], default: 'open' },
  evidence: mongoose.Schema.Types.Mixed,
  requestDetails: {
    method: String,
    url: String,
    headers: mongoose.Schema.Types.Mixed,
    body: String
  },
  responseDetails: {
    status: Number,
    headers: mongoose.Schema.Types.Mixed,
    body: String
  },
  affectedResource: String,
  affectedParameter: String
}, { _id: true });

const scanSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  targetUrl: { type: String, required: true },
  status: { type: String, enum: ['queued', 'running', 'completed', 'failed'], default: 'queued' },
  progress: { type: Number, default: 0 },
  findings: [findingSchema],
  summary: {
    critical: { type: Number, default: 0 },
    high: { type: Number, default: 0 },
    medium: { type: Number, default: 0 },
    low: { type: Number, default: 0 },
    info: { type: Number, default: 0 }
  },
  startedAt: Date,
  finishedAt: Date,
  error: String,
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true }
}, { timestamps: true });

scanSchema.index({ targetUrl: 'text', status: 1, createdAt: -1 });

export const Scan = mongoose.model('Scan', scanSchema);
