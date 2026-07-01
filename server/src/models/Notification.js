import mongoose from 'mongoose';

const NotificationSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  category: { type: String, enum: ['system', 'security', 'projects', 'proxy', 'scanner', 'intruder', 'reports'], default: 'system' },
  type: { type: String, enum: ['info', 'success', 'warning', 'error'], default: 'info' },
  isRead: { type: Boolean, default: false },
  link: { type: String }, // Optional deep link
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 30 } // Auto-delete after 30 days
});

// Index for fast querying by workspace and read status
NotificationSchema.index({ workspace: 1, isRead: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', NotificationSchema);
