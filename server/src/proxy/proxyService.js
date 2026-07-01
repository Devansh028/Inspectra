import http from 'http';
import fetch from 'node-fetch';
import { CapturedRequest } from '../models/CapturedRequest.js';
import { CapturedResponse } from '../models/CapturedResponse.js';
import { emit } from '../socket/socketManager.js';
import { persistLog } from '../services/logService.js';
import { env } from '../config/env.js';

let proxyServer = null;
let currentPort = env.proxyPort;

function collectBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function targetFromRequest(req) {
  if (/^https?:\/\//i.test(req.url)) return req.url;
  const host = req.headers.host;
  return `http://${host}${req.url}`;
}

export function proxyStatus() {
  return { running: Boolean(proxyServer), port: currentPort };
}

export async function startProxy({ port = env.proxyPort, user = null } = {}) {
  if (proxyServer) return proxyStatus();
  currentPort = Number(port);
  proxyServer = http.createServer(async (req, res) => {
    const started = Date.now();
    const targetUrl = targetFromRequest(req);
    const bodyBuffer = await collectBody(req);
    const headers = { ...req.headers };
    delete headers['proxy-connection'];

    try {
      const requestDoc = await CapturedRequest.create({
        method: req.method,
        url: targetUrl,
        protocol: new URL(targetUrl).protocol,
        host: new URL(targetUrl).host,
        path: new URL(targetUrl).pathname,
        query: Object.fromEntries(new URL(targetUrl).searchParams.entries()),
        headers,
        cookies: Object.fromEntries((headers.cookie || '').split(';').filter(Boolean).map((part) => {
          const [key, ...value] = part.trim().split('=');
          return [key, value.join('=')];
        })),
        body: bodyBuffer.toString('utf8'),
        source: 'proxy',
        user
      });

      const upstream = await fetch(targetUrl, {
        method: req.method,
        headers,
        body: ['GET', 'HEAD'].includes(req.method) ? undefined : bodyBuffer,
        redirect: 'manual'
      });
      const responseBuffer = Buffer.from(await upstream.arrayBuffer());
      const responseHeaders = Object.fromEntries(upstream.headers.entries());
      const responseDoc = await CapturedResponse.create({
        request: requestDoc._id,
        statusCode: upstream.status,
        headers: responseHeaders,
        cookies: {},
        body: responseBuffer.toString('utf8'),
        responseTimeMs: Date.now() - started,
        sizeBytes: responseBuffer.length
      });
      emit('proxy:capture', { request: requestDoc, response: responseDoc });
      res.writeHead(upstream.status, responseHeaders);
      res.end(responseBuffer);
    } catch (error) {
      await persistLog({ level: 'error', category: 'proxy', message: error.message, user });
      res.writeHead(502, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: 'Proxy upstream request failed', error: error.message }));
    }
  });

  proxyServer.on('connect', (_req, socket) => {
    socket.write('HTTP/1.1 501 HTTPS tunneling is not enabled in this Inspectra proxy build\r\n\r\n');
    socket.end();
  });

  await new Promise((resolve) => proxyServer.listen(currentPort, resolve));
  await persistLog({ category: 'proxy', message: `Proxy started on port ${currentPort}`, user });
  emit('proxy:status', proxyStatus());
  return proxyStatus();
}

export async function stopProxy({ user = null } = {}) {
  if (!proxyServer) return proxyStatus();
  await new Promise((resolve) => proxyServer.close(resolve));
  proxyServer = null;
  await persistLog({ category: 'proxy', message: 'Proxy stopped', user });
  emit('proxy:status', proxyStatus());
  return proxyStatus();
}
