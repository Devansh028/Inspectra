import mongoose from 'mongoose';

const targetScopeSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  type: { type: String, enum: ['include', 'exclude'], required: true },
  ruleType: { type: String, enum: ['domain', 'regex', 'wildcard'], default: 'domain' },
  pattern: { type: String, required: true },
  description: String,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

targetScopeSchema.index({ workspace: 1, type: 1 });

export const TargetScope = mongoose.model('TargetScope', targetScopeSchema);
