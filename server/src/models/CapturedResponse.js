import mongoose from 'mongoose';

const capturedResponseSchema = new mongoose.Schema({
  request: { type: mongoose.Schema.Types.ObjectId, ref: 'CapturedRequest', required: true },
  statusCode: Number,
  headers: mongoose.Schema.Types.Mixed,
  cookies: mongoose.Schema.Types.Mixed,
  body: String,
  responseTimeMs: Number,
  sizeBytes: Number
}, { timestamps: true });

export const CapturedResponse = mongoose.model('CapturedResponse', capturedResponseSchema);
