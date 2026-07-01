import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  refreshToken: { type: String, required: true, unique: true }, // securely hashed version of token
  ipAddress: { type: String },
  userAgent: { type: String },
  deviceType: { type: String },
  os: { type: String },
  browser: { type: String },
  lastActive: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
  status: { type: String, enum: ['active', 'revoked', 'expired'], default: 'active' }
}, { timestamps: true });

// Auto-delete expired sessions (TTL index)
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
sessionSchema.index({ user: 1, status: 1 });

export const Session = mongoose.model('Session', sessionSchema);
