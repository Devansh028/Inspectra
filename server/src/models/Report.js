import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  scan: { type: mongoose.Schema.Types.ObjectId, ref: 'Scan' },
  title: { type: String, required: true },
  format: { type: String, enum: ['json', 'html', 'pdf'], required: true },
  content: { type: String, required: true },
  mimeType: { type: String, required: true },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true }
}, { timestamps: true });

reportSchema.index({ title: 'text', format: 1 });

export const Report = mongoose.model('Report', reportSchema);
