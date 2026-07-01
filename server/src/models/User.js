import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  username: { type: String, unique: true, sparse: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['system_admin', 'user'], default: 'user' },
  avatar: { type: String }, // URL or path
  organization: { type: String },
  timezone: { type: String, default: 'UTC' },
  language: { type: String, default: 'en' },
  isEmailVerified: { type: Boolean, default: false },
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  emailVerificationToken: String,
  emailVerificationExpire: Date,
  preferences: {
    theme: { type: String, enum: ['dark', 'system'], default: 'dark' },
    proxyPort: { type: Number, default: 8081 },
    scannerTimeout: { type: Number, default: 12000 },
    exportFormat: { type: String, enum: ['json', 'csv', 'pdf'], default: 'json' }
  },
  lastLoginAt: Date
}, { timestamps: true });

userSchema.index({ name: 'text', email: 'text', role: 'text' });

userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.password;
    delete ret.resetPasswordToken;
    delete ret.resetPasswordExpire;
    delete ret.emailVerificationToken;
    delete ret.emailVerificationExpire;
    return ret;
  }
});

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  return next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model('User', userSchema);
