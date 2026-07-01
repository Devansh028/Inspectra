import { asyncHandler } from '../utils/asyncHandler.js';
import * as collectionService from '../services/collectionService.js';

export const listCollectionItems = asyncHandler(async (req, res) => {
  const items = await collectionService.listCollectionItems(req);
  res.json({ success: true, items });
});

export const createCollectionItem = asyncHandler(async (req, res) => {
  const item = await collectionService.createCollectionItem(req, req.body);
  res.status(201).json({ success: true, item });
});

export const getCollectionItem = asyncHandler(async (req, res) => {
  const item = await collectionService.getCollectionItem(req, req.params.id);
  res.json({ success: true, item });
});

export const updateCollectionItem = asyncHandler(async (req, res) => {
  const item = await collectionService.updateCollectionItem(req, req.params.id, req.body);
  res.json({ success: true, item });
});

export const deleteCollectionItem = asyncHandler(async (req, res) => {
  await collectionService.deleteCollectionItem(req, req.params.id);
  res.json({ success: true });
});
