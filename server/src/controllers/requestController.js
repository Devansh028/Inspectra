import { asyncHandler } from '../utils/asyncHandler.js';
import * as requestService from '../services/requestService.js';

export const listRequests = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await requestService.listRequests(req)) });
});

export const createRequest = asyncHandler(async (req, res) => {
  const request = await requestService.createRequest(req.body, req);
  res.status(201).json({ success: true, request });
});

export const getRequest = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await requestService.getRequest(req, req.params.id)) });
});

export const updateRequest = asyncHandler(async (req, res) => {
  res.json({ success: true, request: await requestService.updateRequest(req, req.params.id, req.body) });
});

export const deleteRequest = asyncHandler(async (req, res) => {
  await requestService.deleteRequest(req, req.params.id);
  res.json({ success: true });
});
