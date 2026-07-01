import PDFDocument from 'pdfkit';
import { Report } from '../models/Report.js';
import { Scan } from '../models/Scan.js';
import { ApiError } from '../utils/ApiError.js';

function executiveSummary(scan) {
  const total = scan.findings.length;
  const criticalHigh = scan.summary.critical + scan.summary.high;
  return criticalHigh > 0
    ? `${total} findings were identified, including ${criticalHigh} critical or high severity issues requiring urgent remediation.`
    : `${total} findings were identified. No critical or high severity issues were detected by the configured checks.`;
}

function jsonContent(scan) {
  return JSON.stringify({
    title: `Inspectra Security Report - ${scan.targetUrl}`,
    timestamp: new Date().toISOString(),
    executiveSummary: executiveSummary(scan),
    targetUrl: scan.targetUrl,
    summary: scan.summary,
    findings: scan.findings
  }, null, 2);
}

function htmlContent(scan) {
  const findings = scan.findings.map((finding) => `
    <article>
      <h3>${finding.title}</h3>
      <p><strong>Severity:</strong> ${finding.severity.toUpperCase()} | <strong>CVSS:</strong> ${finding.cvss}</p>
      <p>${finding.description}</p>
      <p><strong>Risk:</strong> ${finding.risk}</p>
      <p><strong>Recommendation:</strong> ${finding.recommendation}</p>
      <p><strong>Reference:</strong> <a href="${finding.reference}">${finding.reference}</a></p>
    </article>
  `).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>Inspectra Report</title><style>body{font-family:Inter,Arial,sans-serif;background:#080b12;color:#e5e7eb;padding:40px}article{border:1px solid #273244;border-radius:8px;padding:18px;margin:16px 0}h1,h2,h3{color:#fff}.chart span{display:inline-block;margin:6px;padding:8px 12px;background:#1f2937;border-radius:6px}</style></head><body><h1>Inspectra Security Report</h1><p>${new Date().toISOString()}</p><h2>Executive Summary</h2><p>${executiveSummary(scan)}</p><div class="chart">${Object.entries(scan.summary).map(([k,v]) => `<span>${k}: ${v}</span>`).join('')}</div><h2>Findings</h2>${findings}</body></html>`;
}

function csvContent(scan) {
  const escapeCsv = (str) => `"${String(str || '').replace(/"/g, '""')}"`;
  const headers = ['Title', 'Severity', 'CVSS', 'Description', 'Risk', 'Recommendation', 'Reference'].join(',');
  const rows = scan.findings.map((f) => 
    [f.title, f.severity, f.cvss, f.description, f.risk, f.recommendation, f.reference].map(escapeCsv).join(',')
  ).join('\n');
  return `${headers}\n${rows}`;
}

function pdfContent(scan) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ margin: 48 });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks).toString('base64')));
    doc.fontSize(22).text('Inspectra Security Report');
    doc.moveDown().fontSize(10).text(new Date().toISOString());
    doc.moveDown().fontSize(15).text('Executive Summary');
    doc.fontSize(11).text(executiveSummary(scan));
    doc.moveDown().fontSize(15).text('Severity Summary');
    Object.entries(scan.summary).forEach(([key, value]) => doc.fontSize(11).text(`${key}: ${value}`));
    doc.moveDown().fontSize(15).text('Findings');
    scan.findings.forEach((finding) => {
      doc.moveDown().fontSize(13).text(`${finding.title} (${finding.severity.toUpperCase()})`);
      doc.fontSize(10).text(`CVSS: ${finding.cvss}`);
      doc.text(finding.description);
      doc.text(`Risk: ${finding.risk}`);
      doc.text(`Recommendation: ${finding.recommendation}`);
      doc.text(`Reference: ${finding.reference}`);
    });
    doc.end();
  });
}

export async function generateReport({ scanId, format = 'json', user = null }) {
  const scan = await Scan.findById(scanId);
  if (!scan) throw new ApiError(404, 'Scan not found');
  let content;
  let mimeType;
  if (format === 'html') {
    content = htmlContent(scan);
    mimeType = 'text/html';
  } else if (format === 'pdf') {
    content = await pdfContent(scan);
    mimeType = 'application/pdf';
  } else if (format === 'csv') {
    content = csvContent(scan);
    mimeType = 'text/csv';
  } else {
    content = jsonContent(scan);
    mimeType = 'application/json';
  }
  return Report.create({
    project: scan.project,
    scan: scan._id,
    title: `Inspectra ${format.toUpperCase()} Report - ${scan.targetUrl}`,
    format,
    content,
    mimeType,
    generatedBy: user
  });
}
