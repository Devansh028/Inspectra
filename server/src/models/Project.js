import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  type: { type: String, required: true },
  message: { type: String, required: true },
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  targetUrl: { type: String, required: true, trim: true },
  status: { type: String, enum: ['active', 'archived'], default: 'active' },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  tags: [{ type: String, trim: true }],
  activity: [activitySchema]
}, { timestamps: true });

projectSchema.index({ workspace: 1, status: 1, createdAt: -1 });
projectSchema.index({ name: 'text', description: 'text', targetUrl: 'text', tags: 'text' });

export const Project = mongoose.model('Project', projectSchema);
