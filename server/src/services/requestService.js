import { CapturedRequest } from '../models/CapturedRequest.js';
import { CapturedResponse } from '../models/CapturedResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { ownedFilter, pagedResponse, pagination } from '../utils/query.js';

function normalizeRequestPayload(payload, userId) {
  const url = new URL(payload.url);
  return {
    project: payload.project || null,
    method: payload.method,
    url: payload.url,
    protocol: payload.protocol || url.protocol,
    host: payload.host || url.host,
    path: payload.path || url.pathname,
    query: payload.query || Object.fromEntries(url.searchParams.entries()),
    headers: payload.headers || {},
    cookies: payload.cookies || {},
    body: payload.body || '',
    source: payload.source || 'manual',
    tags: payload.tags || [],
    workspace: req.workspace._id
  };
}

export async function listRequests(req) {
  const { page, limit, skip } = pagination(req.query);
  const filter = ownedFilter(req, 'workspace');
  if (req.query.project) filter.project = req.query.project;
  if (req.query.method) filter.method = req.query.method.toUpperCase();
  if (req.query.source) filter.source = req.query.source;
  if (req.query.search) filter.$text = { $search: req.query.search };
  const [items, total] = await Promise.all([
    CapturedRequest.find(filter).populate('project', 'name targetUrl').sort({ createdAt: -1 }).skip(skip).limit(limit),
    CapturedRequest.countDocuments(filter)
  ]);
  return pagedResponse({ items, total, page, limit });
}

export async function createRequest(payload, req) {
  return CapturedRequest.create(normalizeRequestPayload(payload, req));
}

export async function getRequest(req, id) {
  const request = await CapturedRequest.findOne({ _id: id, ...ownedFilter(req, 'workspace') }).populate('project', 'name targetUrl');
  if (!request) throw new ApiError(404, 'Captured request not found');
  const responses = await CapturedResponse.find({ request: request._id }).sort({ createdAt: -1 });
  return { request, responses };
}

export async function updateRequest(req, id, payload) {
  const request = await CapturedRequest.findOne({ _id: id, ...ownedFilter(req, 'workspace') });
  if (!request) throw new ApiError(404, 'Captured request not found');
  const next = normalizeRequestPayload({ ...request.toObject(), ...payload }, req);
  Object.assign(request, next);
  await request.save();
  return request;
}

export async function deleteRequest(req, id) {
  const request = await CapturedRequest.findOneAndDelete({ _id: id, ...ownedFilter(req, 'workspace') });
  if (!request) throw new ApiError(404, 'Captured request not found');
  await CapturedResponse.deleteMany({ request: request._id });
  return true;
}
