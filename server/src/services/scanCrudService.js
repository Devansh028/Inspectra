import { Scan } from '../models/Scan.js';
import { ApiError } from '../utils/ApiError.js';
import { ownedFilter, pagedResponse, pagination } from '../utils/query.js';

function summarize(findings = []) {
  return findings.reduce((acc, item) => {
    const severity = item.severity || 'info';
    acc[severity] = (acc[severity] || 0) + 1;
    return acc;
  }, { critical: 0, high: 0, medium: 0, low: 0, info: 0 });
}

export async function listScans(req) {
  const { page, limit, skip } = pagination(req.query);
  const filter = ownedFilter(req, 'workspace');
  if (req.query.project) filter.project = req.query.project;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) filter.$text = { $search: req.query.search };
  const [items, total] = await Promise.all([
    Scan.find(filter).populate('project', 'name targetUrl').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Scan.countDocuments(filter)
  ]);
  return pagedResponse({ items, total, page, limit });
}

export async function createScan(payload, req) {
  const findings = payload.findings || [];
  return Scan.create({
    workspace: req.workspace._id,
    project: payload.project || null,
    targetUrl: payload.targetUrl,
    status: payload.status || 'queued',
    progress: payload.progress ?? 0,
    findings,
    summary: payload.summary || summarize(findings),
    startedAt: payload.startedAt,
    finishedAt: payload.finishedAt,
    error: payload.error,
    createdBy: payload.createdBy || req.user._id
  });
}

export async function getScan(req, id) {
  const scan = await Scan.findOne({ _id: id, ...ownedFilter(req, 'workspace') }).populate('project', 'name targetUrl');
  if (!scan) throw new ApiError(404, 'Scan not found');
  return scan;
}

export async function updateScan(req, id, payload) {
  const scan = await getScan(req, id);
  ['project', 'targetUrl', 'status', 'progress', 'findings', 'summary', 'startedAt', 'finishedAt', 'error'].forEach((field) => {
    if (payload[field] !== undefined) scan[field] = payload[field];
  });
  if (payload.findings && !payload.summary) scan.summary = summarize(payload.findings);
  await scan.save();
  return scan;
}

export async function deleteScan(req, id) {
  const scan = await Scan.findOneAndDelete({ _id: id, ...ownedFilter(req, 'workspace') });
  if (!scan) throw new ApiError(404, 'Scan not found');
  return true;
}
