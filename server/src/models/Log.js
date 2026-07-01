import mongoose from 'mongoose';

const logSchema = new mongoose.Schema({
  level: { type: String, enum: ['debug', 'info', 'warn', 'error'], default: 'info' },
  category: { type: String, enum: ['application', 'scanner', 'proxy', 'authentication', 'error'], default: 'application' },
  message: { type: String, required: true },
  meta: mongoose.Schema.Types.Mixed,
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

logSchema.index({ message: 'text', category: 1, createdAt: -1 });

export const Log = mongoose.model('Log', logSchema);
