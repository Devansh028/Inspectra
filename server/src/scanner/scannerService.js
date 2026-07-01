import fetch from 'node-fetch';
import { env } from '../config/env.js';
import { Scan } from '../models/Scan.js';
import { emit } from '../socket/socketManager.js';
import { persistLog } from '../services/logService.js';

const checks = [
  ['strict-transport-security', 'HSTS Missing', 'medium', 'HTTP Strict Transport Security is not present.', 'Enable HSTS with a long max-age and includeSubDomains.', 5.3, 'CWE-319', 'A02:2021-Cryptographic Failures', 'low', 'Can allow attackers to downgrade connections to plaintext HTTP and intercept sensitive data.'],
  ['content-security-policy', 'Content Security Policy Missing', 'medium', 'CSP is not present, increasing XSS impact.', 'Deploy a restrictive Content-Security-Policy header.', 5.4, 'CWE-352', 'A03:2021-Injection', 'high', 'Increases the likelihood of Cross-Site Scripting (XSS) and data injection attacks succeeding.'],
  ['x-frame-options', 'Clickjacking Protection Missing', 'medium', 'X-Frame-Options is not present.', 'Set X-Frame-Options DENY or SAMEORIGIN.', 4.3, 'CWE-1021', 'A05:2021-Security Misconfiguration', 'medium', 'An attacker can embed the site in an iframe to trick users into performing unintended actions (Clickjacking).'],
  ['x-content-type-options', 'MIME Sniffing Protection Missing', 'low', 'X-Content-Type-Options is not present.', 'Set X-Content-Type-Options to nosniff.', 3.1, 'CWE-116', 'A05:2021-Security Misconfiguration', 'low', 'Allows browsers to sniff MIME types, which can lead to XSS if user-supplied files are rendered as HTML.'],
  ['referrer-policy', 'Referrer Policy Missing', 'low', 'Referrer-Policy is not present.', 'Set a strict referrer policy.', 2.6, 'CWE-116', 'A01:2021-Broken Access Control', 'low', 'May leak sensitive URLs containing tokens or session IDs to third-party domains via the Referer header.'],
  ['permissions-policy', 'Permissions Policy Missing', 'low', 'Permissions-Policy is not present.', 'Disable browser capabilities not required by the application.', 2.6, 'CWE-116', 'A05:2021-Security Misconfiguration', 'low', 'Allows potentially malicious iframes or third-party scripts to access device hardware (camera, microphone) unnecessarily.']
];

function finding(title, severity, description, recommendation, cvss, cwe, owasp, likelihood, impact, evidence = {}, requestDetails, responseDetails) {
  return {
    title,
    severity,
    description,
    impact,
    likelihood,
    recommendation,
    reference: ['https://owasp.org/www-project-secure-headers/'],
    cvss,
    cwe,
    owasp,
    evidence,
    requestDetails,
    responseDetails,
    status: 'open'
  };
}

function summarize(findings) {
  return findings.reduce((acc, item) => {
    acc[item.severity] += 1;
    return acc;
  }, { critical: 0, high: 0, medium: 0, low: 0, info: 0 });
}

async function updateProgress(scan, currentCheck, progress, emitFunc) {
  scan.progress = progress;
  await scan.save();
  emitFunc('scanner:progress', { ...scan.toObject(), currentCheck });
}

export async function runScan({ targetUrl, project = null, user = null }) {
  const scan = await Scan.create({ targetUrl, project, createdBy: user, status: 'running', startedAt: new Date(), progress: 0 });
  await updateProgress(scan, 'Initializing scan...', 5, emit);
  await persistLog({ category: 'scanner', message: `Scanner started for ${targetUrl}`, user });

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), env.scannerTimeoutMs);
    const response = await fetch(targetUrl, { method: 'GET', redirect: 'manual', signal: controller.signal });
    clearTimeout(timer);
    const headers = Object.fromEntries(response.headers.entries());
    const findings = [];
    const parsed = new URL(targetUrl);

    const totalSteps = checks.length + 4; // https, server, cookies, options, directory = 5 + checks
    let currentStep = 1;
    const stepProgress = () => Math.floor(5 + (currentStep++ / totalSteps) * 90);

    await updateProgress(scan, 'Checking HTTPS enforcement...', stepProgress(), emit);
    if (parsed.protocol !== 'https:') {
      findings.push(finding('HTTPS Not Enforced', 'high', 'The target URL is served over HTTP.', 'Redirect all HTTP traffic to HTTPS and use secure cookies.', 7.4, 'CWE-319', 'A02:2021-Cryptographic Failures', 'high', 'All traffic is unencrypted, allowing network-level attackers to intercept credentials and session cookies.', { protocol: parsed.protocol }, { method: 'GET', url: targetUrl }, { status: response.status, headers }));
    }

    for (const [header, title, severity, description, recommendation, cvss, cwe, owasp, likelihood, impact] of checks) {
      await updateProgress(scan, `Checking security header: ${header}...`, stepProgress(), emit);
      if (!headers[header]) findings.push(finding(title, severity, description, recommendation, cvss, cwe, owasp, likelihood, impact, { missingHeader: header }, { method: 'GET', url: targetUrl }, { status: response.status, headers }));
    }

    await updateProgress(scan, 'Checking server disclosure...', stepProgress(), emit);
    const server = headers.server || headers['x-powered-by'];
    if (server) {
      findings.push(finding('Server Technology Disclosure', 'info', 'Server technology is disclosed in response headers.', 'Remove or normalize technology-identifying headers.', 1.8, 'CWE-200', 'A05:2021-Security Misconfiguration', 'medium', 'Information disclosure assists attackers in fingerprinting the target.', { server }, { method: 'GET', url: targetUrl }, { status: response.status, headers }));
    }

    await updateProgress(scan, 'Checking cookie security...', stepProgress(), emit);
    const cookies = response.headers.raw?.()['set-cookie'] || [];
    cookies.forEach((cookie) => {
      const lower = cookie.toLowerCase();
      if (!lower.includes('httponly') || !lower.includes('secure') || !lower.includes('samesite')) {
        findings.push(finding('Cookie Security Attributes Missing', 'medium', 'A cookie is missing Secure, HttpOnly, or SameSite attributes.', 'Set Secure, HttpOnly, and SameSite on sensitive cookies.', 5.0, 'CWE-614', 'A05:2021-Security Misconfiguration', 'high', 'Increases risk of session hijacking via XSS or network interception.', { cookie: cookie.split(';')[0] }, { method: 'GET', url: targetUrl }, { status: response.status, headers }));
      }
    });

    await updateProgress(scan, 'Auditing OPTIONS method & CORS...', stepProgress(), emit);

    let optionsHeaders = {};
    try {
      const optionsResponse = await fetch(targetUrl, { method: 'OPTIONS', signal: AbortSignal.timeout(env.scannerTimeoutMs) });
      optionsHeaders = Object.fromEntries(optionsResponse.headers.entries());
      const allow = optionsHeaders.allow || optionsHeaders['access-control-allow-methods'];
      if (allow?.toUpperCase().includes('TRACE')) {
        findings.push(finding('Dangerous HTTP Method Enabled', 'medium', 'The server advertises TRACE support.', 'Disable TRACE and unnecessary HTTP methods.', 5.0, 'CWE-693', 'A05:2021-Security Misconfiguration', 'medium', 'Can be abused for Cross-Site Tracing (XST) attacks.', { allow }, { method: 'OPTIONS', url: targetUrl }, { status: optionsResponse.status, headers: optionsHeaders }));
      }
      if (optionsHeaders['access-control-allow-origin'] === '*') {
        findings.push(finding('Permissive CORS Policy', 'medium', 'CORS allows all origins.', 'Restrict Access-Control-Allow-Origin to trusted domains.', 5.3, 'CWE-942', 'A01:2021-Broken Access Control', 'medium', 'Allows arbitrary third-party websites to read authenticated cross-origin data.', optionsHeaders, { method: 'OPTIONS', url: targetUrl }, { status: optionsResponse.status, headers: optionsHeaders }));
      }
    } catch {
      findings.push(finding('OPTIONS Method Not Auditable', 'info', 'The scanner could not inspect OPTIONS behavior.', 'Confirm allowed methods manually for sensitive endpoints.', 0.0, 'CWE-200', 'A05:2021-Security Misconfiguration', 'low', 'Unknown configuration state.', null, { method: 'OPTIONS', url: targetUrl }, null));
    }

    await updateProgress(scan, 'Checking for directory listings...', stepProgress(), emit);
    const body = await response.text();
    if (/index of\s*\/|directory listing/i.test(body)) {
      findings.push(finding('Directory Listing Enabled', 'high', 'Directory listing content was detected.', 'Disable directory indexes on the web server.', 7.1, 'CWE-548', 'A01:2021-Broken Access Control', 'high', 'Exposes sensitive files, source code, and configuration to unauthorized users.', { bodySnippet: body.substring(0, 100) }, { method: 'GET', url: targetUrl }, { status: response.status, headers }));
    }

    scan.status = 'completed';
    scan.progress = 100;
    scan.findings = findings;
    scan.summary = summarize(findings);
    scan.finishedAt = new Date();
    await scan.save();
    emit('scanner:progress', { ...scan.toObject(), currentCheck: 'Scan completed successfully.' });
    emit('dashboard:update', { type: 'scan', scan });
    await persistLog({ category: 'scanner', message: `Scanner completed for ${targetUrl}`, meta: scan.summary, user });
    return scan;
  } catch (error) {
    scan.status = 'failed';
    scan.error = error.message;
    scan.finishedAt = new Date();
    await scan.save();
    emit('scanner:progress', scan);
    await persistLog({ level: 'error', category: 'scanner', message: `Scanner failed for ${targetUrl}: ${error.message}`, user });
    return scan;
  }
}
