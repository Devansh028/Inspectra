import { CapturedRequest } from '../models/CapturedRequest.js';
import { CapturedResponse } from '../models/CapturedResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { ownedFilter, pagedResponse, pagination } from '../utils/query.js';

async function assertRequestAccess(req, requestId) {
  const request = await CapturedRequest.findOne({ _id: requestId, ...ownedFilter(req, 'workspace') });
  if (!request) throw new ApiError(404, 'Captured request not found');
  return request;
}

export async function listResponses(req) {
  const { page, limit, skip } = pagination(req.query);
  const requestFilter = ownedFilter(req, 'workspace');
  if (req.query.project) requestFilter.project = req.query.project;
  const requests = await CapturedRequest.find(requestFilter).select('_id');
  const filter = { request: { $in: requests.map((item) => item._id) } };
  if (req.query.request) filter.request = req.query.request;
  if (req.query.statusCode) filter.statusCode = Number(req.query.statusCode);
  const [items, total] = await Promise.all([
    CapturedResponse.find(filter).populate('request', 'method url source').sort({ createdAt: -1 }).skip(skip).limit(limit),
    CapturedResponse.countDocuments(filter)
  ]);
  return pagedResponse({ items, total, page, limit });
}

export async function createResponse(req, payload) {
  await assertRequestAccess(req, payload.request);
  return CapturedResponse.create({
    request: payload.request,
    statusCode: payload.statusCode,
    headers: payload.headers || {},
    cookies: payload.cookies || {},
    body: payload.body || '',
    responseTimeMs: payload.responseTimeMs || 0,
    sizeBytes: payload.sizeBytes ?? Buffer.byteLength(payload.body || '')
  });
}

export async function getResponse(req, id) {
  const response = await CapturedResponse.findById(id).populate('request', 'method url workspace project source');
  if (!response) throw new ApiError(404, 'Captured response not found');
  await assertRequestAccess(req, response.request._id);
  return response;
}

export async function updateResponse(req, id, payload) {
  const response = await getResponse(req, id);
  ['statusCode', 'headers', 'cookies', 'body', 'responseTimeMs', 'sizeBytes'].forEach((field) => {
    if (payload[field] !== undefined) response[field] = payload[field];
  });
  if (payload.request && String(payload.request) !== String(response.request._id)) {
    await assertRequestAccess(req, payload.request);
    response.request = payload.request;
  }
  await response.save();
  return CapturedResponse.findById(response._id).populate('request', 'method url source');
}

export async function deleteResponse(req, id) {
  const response = await getResponse(req, id);
  await CapturedResponse.deleteOne({ _id: response._id });
  return true;
}
