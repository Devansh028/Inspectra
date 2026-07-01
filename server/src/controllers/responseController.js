import { asyncHandler } from '../utils/asyncHandler.js';
import * as responseService from '../services/responseService.js';

export const listResponses = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await responseService.listResponses(req)) });
});

export const createResponse = asyncHandler(async (req, res) => {
  const response = await responseService.createResponse(req, req.body);
  res.status(201).json({ success: true, response });
});

export const getResponse = asyncHandler(async (req, res) => {
  res.json({ success: true, response: await responseService.getResponse(req, req.params.id) });
});

export const updateResponse = asyncHandler(async (req, res) => {
  res.json({ success: true, response: await responseService.updateResponse(req, req.params.id, req.body) });
});

export const deleteResponse = asyncHandler(async (req, res) => {
  await responseService.deleteResponse(req, req.params.id);
  res.json({ success: true });
});
