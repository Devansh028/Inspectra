import { Scan } from '../models/Scan.js';
import { Report } from '../models/Report.js';
import { Log } from '../models/Log.js';
import { Project } from '../models/Project.js';
import { CapturedRequest } from '../models/CapturedRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { runScan } from '../scanner/scannerService.js';
import { sendRequest } from '../repeater/repeaterService.js';
import { transform, decodeJwt } from '../decoder/decoderService.js';
import { runIntruder } from '../intruder/intruderService.js';
import { generateReport } from '../reports/reportService.js';
import { ApiError } from '../utils/ApiError.js';
import { IntruderAttack } from '../models/IntruderAttack.js';

export const scannerStart = asyncHandler(async (req, res) => {
  const scan = await runScan({ targetUrl: req.body.targetUrl, project: req.body.project, user: req.user._id });
  res.status(201).json({ success: true, scan });
});

export const scannerList = asyncHandler(async (req, res) => {
  const scans = await Scan.find({ createdBy: req.user._id }).sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, scans });
});

export const scannerGet = asyncHandler(async (req, res) => {
  const scan = await Scan.findOne({ _id: req.params.id, createdBy: req.user._id });
  if (!scan) throw new ApiError(404, 'Scan not found');
  res.json({ success: true, scan });
});

export const repeaterSend = asyncHandler(async (req, res) => {
  const result = await sendRequest({ ...req.body, user: req.user._id });
  res.json({ success: true, ...result });
});

export const decoderTransform = asyncHandler(async (req, res) => {
  res.json({ success: true, output: transform(req.body) });
});

export const jwtDecode = asyncHandler(async (req, res) => {
  res.json({ success: true, decoded: decodeJwt(req.body.token) });
});

export const intruderStart = asyncHandler(async (req, res) => {
  const attack = await IntruderAttack.create({
    workspace: req.workspace._id,
    name: req.body.name || `Intruder Attack ${new Date().toLocaleTimeString()}`,
    mode: req.body.mode || 'sniper',
    targetUrl: req.body.request?.url || '',
    baseRequest: req.body.request,
    positions: req.body.positions || [],
    payloadSets: req.body.payloadSets || [],
    createdBy: req.user._id,
    status: 'pending'
  });

  runIntruder({ 
    attackId: attack._id, 
    request: req.body.request, 
    wordlist: req.body.wordlist, 
    mode: req.body.mode, 
    user: req.user._id,
    workspaceId: req.workspace._id
  }).catch(console.error);

  res.json({ success: true, attackId: attack._id, message: 'Attack started via sockets' });
});

export const intruderControl = asyncHandler(async (req, res) => {
  const { attackId, action } = req.body;
  const { controlIntruder } = await import('../intruder/intruderService.js');
  controlIntruder(attackId, action);
  res.json({ success: true, action, attackId });
});

export const intruderList = asyncHandler(async (req, res) => {
  const attacks = await IntruderAttack.find({ workspace: req.workspace._id }).sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, attacks });
});

export const intruderGet = asyncHandler(async (req, res) => {
  const attack = await IntruderAttack.findOne({ _id: req.params.id, workspace: req.workspace._id });
  if (!attack) throw new ApiError(404, 'Intruder attack not found');
  res.json({ success: true, attack });
});

export const reportsCreate = asyncHandler(async (req, res) => {
  const report = await generateReport({ scanId: req.body.scanId, format: req.body.format, user: req.user._id });
  res.status(201).json({ success: true, report });
});

export const reportsList = asyncHandler(async (req, res) => {
  const reports = await Report.find({ generatedBy: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, reports });
});

export const reportDownload = asyncHandler(async (req, res) => {
  const report = await Report.findOne({ _id: req.params.id, generatedBy: req.user._id });
  if (!report) throw new ApiError(404, 'Report not found');
  res.setHeader('content-type', report.mimeType);
  res.setHeader('content-disposition', `attachment; filename="inspectra-report.${report.format}"`);
  if (report.format === 'pdf') return res.send(Buffer.from(report.content, 'base64'));
  return res.send(report.content);
});

export const logsList = asyncHandler(async (_req, res) => {
  const logs = await Log.find().sort({ createdAt: -1 }).limit(200);
  res.json({ success: true, logs });
});

export const globalSearch = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json({ success: true, results: { projects: [], requests: [], scans: [], reports: [] } });
  const [projects, requests, scans, reports] = await Promise.all([
    Project.find({ owner: req.user._id, $text: { $search: q } }).limit(8),
    CapturedRequest.find({ user: req.user._id, $text: { $search: q } }).limit(8),
    Scan.find({ createdBy: req.user._id, $text: { $search: q } }).limit(8),
    Report.find({ generatedBy: req.user._id, $text: { $search: q } }).limit(8)
  ]);
  res.json({ success: true, results: { projects, requests, scans, reports } });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const existing = req.user.preferences?.toObject ? req.user.preferences.toObject() : req.user.preferences;
  req.user.preferences = { ...existing, ...req.body };
  await req.user.save();
  res.json({ success: true, preferences: req.user.preferences });
});
