import mongoose from 'mongoose';

const payloadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['wordlist', 'header', 'body', 'query', 'path'], default: 'wordlist' },
  values: [{ type: String }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

payloadSchema.index({ name: 'text', values: 'text' });

export const Payload = mongoose.model('Payload', payloadSchema);
