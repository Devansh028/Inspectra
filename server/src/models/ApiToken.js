import mongoose from 'mongoose';

const apiTokenSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true, maxlength: 50 }, // User-defined name, e.g. 'CI/CD Pipeline'
  tokenHash: { type: String, required: true, unique: true }, // Only store the bcrypt hash of the token
  lastUsedAt: { type: Date },
  expiresAt: { type: Date }, // Optional expiry
  status: { type: String, enum: ['active', 'revoked'], default: 'active' },
  permissions: [{ type: String, enum: ['read', 'write', 'admin'], default: ['read'] }]
}, { timestamps: true });

apiTokenSchema.index({ user: 1, status: 1 });

export const ApiToken = mongoose.model('ApiToken', apiTokenSchema);
