import mongoose from 'mongoose';

const siteMapNodeSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  type: { type: String, enum: ['domain', 'directory', 'endpoint', 'static', 'api'], required: true },
  url: { type: String, required: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'SiteMapNode' },
  method: { type: String },
  status: { type: Number },
  mimeType: { type: String },
  riskScore: { type: Number, default: 0 },
  parameters: [String],
  tags: [String]
}, { timestamps: true });

siteMapNodeSchema.index({ workspace: 1, parent: 1 });
siteMapNodeSchema.index({ url: 1 }, { unique: false });

export const SiteMapNode = mongoose.model('SiteMapNode', siteMapNodeSchema);
