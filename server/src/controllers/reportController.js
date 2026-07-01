import { asyncHandler } from '../utils/asyncHandler.js';
import * as reportService from '../services/reportCrudService.js';

export const listReports = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await reportService.listReports(req)) });
});

export const createReport = asyncHandler(async (req, res) => {
  const report = await reportService.createReport(req.body, req.file, req);
  res.status(201).json({ success: true, report });
});

export const getReport = asyncHandler(async (req, res) => {
  res.json({ success: true, report: await reportService.getReport(req, req.params.id) });
});

export const updateReport = asyncHandler(async (req, res) => {
  res.json({ success: true, report: await reportService.updateReport(req, req.params.id, req.body, req.file) });
});

export const deleteReport = asyncHandler(async (req, res) => {
  await reportService.deleteReport(req, req.params.id);
  res.json({ success: true });
});

export const downloadReport = asyncHandler(async (req, res) => {
  const report = await reportService.getReport(req, req.params.id);
  res.setHeader('content-type', report.mimeType);
  res.setHeader('content-disposition', `attachment; filename="inspectra-report.${report.format}"`);
  if (report.format === 'pdf') return res.send(Buffer.from(report.content, 'base64'));
  return res.send(report.content);
});
