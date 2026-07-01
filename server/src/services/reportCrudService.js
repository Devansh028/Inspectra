import { Report } from '../models/Report.js';
import { ApiError } from '../utils/ApiError.js';
import { ownedFilter, pagedResponse, pagination } from '../utils/query.js';

function inferMimeType(format) {
  if (format === 'pdf') return 'application/pdf';
  if (format === 'html') return 'text/html';
  return 'application/json';
}

export async function listReports(req) {
  const { page, limit, skip } = pagination(req.query);
  const filter = ownedFilter(req, 'workspace');
  if (req.query.project) filter.project = req.query.project;
  if (req.query.scan) filter.scan = req.query.scan;
  if (req.query.format) filter.format = req.query.format;
  if (req.query.search) filter.$text = { $search: req.query.search };
  const [items, total] = await Promise.all([
    Report.find(filter).populate('project', 'name targetUrl').populate('scan', 'targetUrl status').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Report.countDocuments(filter)
  ]);
  return pagedResponse({ items, total, page, limit });
}

export async function createReport(payload, file, req) {
  const format = payload.format || 'json';
  const content = file ? file.buffer.toString(format === 'pdf' ? 'base64' : 'utf8') : payload.content;
  if (!content) throw new ApiError(400, 'Report content or upload file is required');
  return Report.create({
    workspace: req.workspace._id,
    project: payload.project || null,
    scan: payload.scan || null,
    title: payload.title,
    format,
    content,
    mimeType: file?.mimetype || payload.mimeType || inferMimeType(format),
    generatedBy: payload.generatedBy || req.user._id
  });
}

export async function getReport(req, id) {
  const report = await Report.findOne({ _id: id, ...ownedFilter(req, 'workspace') }).populate('project', 'name targetUrl').populate('scan', 'targetUrl status');
  if (!report) throw new ApiError(404, 'Report not found');
  return report;
}

export async function updateReport(req, id, payload, file) {
  const report = await getReport(req, id);
  ['project', 'scan', 'title', 'format', 'mimeType'].forEach((field) => {
    if (payload[field] !== undefined) report[field] = payload[field];
  });
  if (file) {
    report.content = file.buffer.toString(report.format === 'pdf' ? 'base64' : 'utf8');
    report.mimeType = file.mimetype;
  } else if (payload.content !== undefined) {
    report.content = payload.content;
  }
  if (!report.mimeType) report.mimeType = inferMimeType(report.format);
  await report.save();
  return report;
}

export async function deleteReport(req, id) {
  const report = await Report.findOneAndDelete({ _id: id, ...ownedFilter(req, 'workspace') });
  if (!report) throw new ApiError(404, 'Report not found');
  return true;
}
