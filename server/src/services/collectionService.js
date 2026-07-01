import { CollectionItem } from '../models/CollectionItem.js';
import { ApiError } from '../utils/ApiError.js';
import { ownedFilter } from '../utils/query.js';

export async function listCollectionItems(req) {
  const filter = ownedFilter(req, 'workspace');
  if (req.query.parentId !== undefined) {
    filter.parentId = req.query.parentId || null;
  }
  return CollectionItem.find(filter).sort({ order: 1, createdAt: 1 });
}

export async function getCollectionItem(req, id) {
  const item = await CollectionItem.findOne({ _id: id, ...ownedFilter(req, 'workspace') });
  if (!item) throw new ApiError(404, 'Collection item not found');
  return item;
}

export async function createCollectionItem(req, payload) {
  return CollectionItem.create({
    workspace: req.workspace._id,
    name: payload.name,
    type: payload.type,
    parentId: payload.parentId || null,
    requestDetails: payload.requestDetails || undefined,
    variables: payload.variables || [],
    order: payload.order || 0,
    createdBy: req.user._id
  });
}

export async function updateCollectionItem(req, id, payload) {
  const item = await getCollectionItem(req, id);
  
  if (payload.name !== undefined) item.name = payload.name;
  if (payload.parentId !== undefined) item.parentId = payload.parentId || null;
  if (payload.order !== undefined) item.order = payload.order;
  
  if (item.type === 'request' && payload.requestDetails) {
    item.requestDetails = { ...item.requestDetails, ...payload.requestDetails };
  }
  
  if (item.type === 'folder' && payload.variables) {
    item.variables = payload.variables;
  }

  await item.save();
  return item;
}

export async function deleteCollectionItem(req, id) {
  const item = await getCollectionItem(req, id);
  
  // If it's a folder, we might want to recursively delete or warn. 
  // For now, we just delete the item and its direct children
  if (item.type === 'folder') {
    await CollectionItem.deleteMany({ parentId: item._id, ...ownedFilter(req, 'workspace') });
  }
  
  await CollectionItem.deleteOne({ _id: id });
  return true;
}
