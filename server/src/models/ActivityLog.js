import mongoose from 'mongoose';

const ActivityLogSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true }, // e.g., 'PROJECT_CREATED', 'SCAN_STARTED'
  resourceId: { type: mongoose.Schema.Types.ObjectId }, // ID of the project, scan, etc.
  resourceType: { type: String }, // 'Project', 'Scan', 'Workspace'
  metadata: { type: mongoose.Schema.Types.Mixed }, // Arbitrary JSON data
  ipAddress: { type: String },
  userAgent: { type: String },
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 90 } // Retain for 90 days for audit
});

ActivityLogSchema.index({ workspace: 1, createdAt: -1 });

export const ActivityLog = mongoose.model('ActivityLog', ActivityLogSchema);
