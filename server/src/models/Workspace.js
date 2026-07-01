import mongoose from 'mongoose';

const workspaceMemberSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['owner', 'admin', 'analyst', 'developer', 'viewer'], required: true },
  joinedAt: { type: Date, default: Date.now }
}, { _id: false });

const workspaceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  slug: { type: String, unique: true, lowercase: true, trim: true },
  description: { type: String, maxlength: 500, default: '' },
  members: [workspaceMemberSchema],
  settings: {
    allowPublicInvites: { type: Boolean, default: false },
    defaultUserRole: { type: String, enum: ['analyst', 'developer', 'viewer'], default: 'viewer' },
    require2FA: { type: Boolean, default: false }
  },
  status: { type: String, enum: ['active', 'archived'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

workspaceSchema.index({ name: 'text', slug: 'text' });
workspaceSchema.index({ 'members.user': 1 }); // Quick lookup for user's workspaces

// Automatically generate slug if not provided or modified
workspaceSchema.pre('save', function(next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Math.random().toString(36).substring(2, 8);
  }
  next();
});

export const Workspace = mongoose.model('Workspace', workspaceSchema);
