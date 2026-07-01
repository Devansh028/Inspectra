import mongoose from 'mongoose';

const collectionItemSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['folder', 'request'], required: true },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'CollectionItem', default: null, index: true },
  
  // Specific to 'request'
  requestDetails: {
    method: { type: String, default: 'GET' },
    url: { type: String, default: '' },
    headers: { type: mongoose.Schema.Types.Mixed, default: {} },
    body: { type: String, default: '' },
    bodyType: { type: String, enum: ['none', 'raw', 'form', 'multipart', 'graphql'], default: 'none' }
  },
  
  // Specific to 'folder' or global context
  variables: [{
    key: String,
    value: String,
    enabled: { type: Boolean, default: true }
  }],
  
  order: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

collectionItemSchema.index({ workspace: 1, parentId: 1, order: 1 });

export const CollectionItem = mongoose.model('CollectionItem', collectionItemSchema);
