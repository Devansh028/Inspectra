import { CapturedRequest } from '../models/CapturedRequest.js';
import { CapturedResponse } from '../models/CapturedResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { toCsv } from '../utils/exporters.js';
import { startProxy, stopProxy, proxyStatus } from '../proxy/proxyService.js';
import { sendRequest } from '../repeater/repeaterService.js';
import { ApiError } from '../utils/ApiError.js';

export const status = asyncHandler(async (_req, res) => res.json({ success: true, status: proxyStatus() }));
export const start = asyncHandler(async (req, res) => res.json({ success: true, status: await startProxy({ port: req.body.port, user: req.user._id }) }));
export const stop = asyncHandler(async (req, res) => res.json({ success: true, status: await stopProxy({ user: req.user._id }) }));

export const history = asyncHandler(async (req, res) => {
  const query = { user: req.user._id };
  if (req.query.search) query.$text = { $search: req.query.search };
  if (req.query.method) query.method = req.query.method;
  const items = await CapturedRequest.find(query).sort({ createdAt: -1 }).limit(Number(req.query.limit || 100));
  const responses = await CapturedResponse.find({ request: { $in: items.map((item) => item._id) } });
  res.json({ success: true, items: items.map((item) => ({ ...item.toObject(), response: responses.find((r) => String(r.request) === String(item._id)) })) });
});

export const replay = asyncHandler(async (req, res) => {
  const request = await CapturedRequest.findOne({ _id: req.params.id, user: req.user._id });
  if (!request) throw new ApiError(404, 'Captured request not found');
  const result = await sendRequest({ ...request.toObject(), user: req.user._id, source: 'repeater' });
  res.json({ success: true, ...result });
});

export const exportHistory = asyncHandler(async (req, res) => {
  const items = await CapturedRequest.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(1000);
  const rows = items.map((item) => ({ method: item.method, url: item.url, source: item.source, createdAt: item.createdAt }));
  if (req.query.format === 'csv') {
    res.setHeader('content-type', 'text/csv');
    return res.send(toCsv(rows));
  }
  return res.json({ success: true, items: rows });
});
