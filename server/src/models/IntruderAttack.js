import mongoose from 'mongoose';

const intruderAttackSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
  name: { type: String, default: 'Unnamed Attack' },
  status: { type: String, enum: ['pending', 'running', 'paused', 'completed', 'cancelled', 'error'], default: 'pending' },
  mode: { type: String, enum: ['sniper', 'battering_ram', 'pitchfork', 'cluster_bomb'], default: 'sniper' },
  
  targetUrl: { type: String, required: true },
  baseRequest: {
    method: String,
    url: String,
    headers: mongoose.Schema.Types.Mixed,
    body: String
  },
  
  positions: [{
    type: { type: String, enum: ['url', 'header', 'body'] },
    key: String,
    startOffset: Number,
    endOffset: Number
  }],
  
  payloadSets: [{
    type: { type: String, enum: ['simple_list', 'numbers', 'custom', 'wordlist'] },
    items: [String],
    options: mongoose.Schema.Types.Mixed // For numbers: start, end, step
  }],
  
  results: [{
    payloads: [String],
    statusCode: Number,
    responseTimeMs: Number,
    sizeBytes: Number,
    status: { type: String, enum: ['success', 'error'], default: 'success' },
    timestamp: Date
  }],
  
  progress: {
    total: { type: Number, default: 0 },
    completed: { type: Number, default: 0 },
    errors: { type: Number, default: 0 }
  },
  
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

export const IntruderAttack = mongoose.model('IntruderAttack', intruderAttackSchema);
