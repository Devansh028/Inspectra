import mongoose from 'mongoose';

const evidenceSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  scan: { type: mongoose.Schema.Types.ObjectId, ref: 'Scan' },
  findingId: { type: mongoose.Schema.Types.ObjectId },
  title: { type: String, required: true },
  type: { type: String, enum: ['screenshot', 'request', 'response', 'har', 'markdown', 'log'], required: true },
  content: { type: mongoose.Schema.Types.Mixed, required: true },
  notes: String,
  tags: [String]
}, { timestamps: true });

evidenceSchema.index({ workspace: 1, findingId: 1 });
evidenceSchema.index({ type: 1 });

export const Evidence = mongoose.model('Evidence', evidenceSchema);
