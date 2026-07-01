import { asyncHandler } from '../utils/asyncHandler.js';
import * as scanService from '../services/scanCrudService.js';
import { generateScanPdf } from '../utils/pdfGenerator.js';

export const listScans = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await scanService.listScans(req)) });
});

export const createScan = asyncHandler(async (req, res) => {
  const scan = await scanService.createScan(req.body, req);
  res.status(201).json({ success: true, scan });
});

export const getScan = asyncHandler(async (req, res) => {
  res.json({ success: true, scan: await scanService.getScan(req, req.params.id) });
});

export const updateScan = asyncHandler(async (req, res) => {
  res.json({ success: true, scan: await scanService.updateScan(req, req.params.id, req.body) });
});

export const deleteScan = asyncHandler(async (req, res) => {
  await scanService.deleteScan(req, req.params.id);
  res.json({ success: true });
});

export const exportScanPdf = asyncHandler(async (req, res) => {
  const scan = await scanService.getScan(req, req.params.id);
  const pdfBuffer = await generateScanPdf(scan);
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="inspectra-scan-${scan._id}.pdf"`);
  res.send(pdfBuffer);
});
