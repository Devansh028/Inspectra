import fetch from 'node-fetch';
import { CapturedRequest } from '../models/CapturedRequest.js';
import { CapturedResponse } from '../models/CapturedResponse.js';

function parseCookies(headers) {
  const raw = headers.raw?.()['set-cookie'] || [];
  return raw.reduce((acc, cookie) => {
    const [pair] = cookie.split(';');
    const [key, value] = pair.split('=');
    acc[key] = value;
    return acc;
  }, {});
}

export async function sendRequest({ url, method = 'GET', headers = {}, body = '', project = null, user = null, source = 'repeater' }) {
  const started = Date.now();
  const hasBody = !['GET', 'HEAD'].includes(method.toUpperCase());
  const response = await fetch(url, {
    method,
    headers,
    body: hasBody ? body : undefined,
    redirect: 'manual'
  });
  const text = await response.text();
  const responseHeaders = Object.fromEntries(response.headers.entries());
  const requestDoc = await CapturedRequest.create({
    project,
    method,
    url,
    protocol: new URL(url).protocol,
    host: new URL(url).host,
    path: new URL(url).pathname,
    query: Object.fromEntries(new URL(url).searchParams.entries()),
    headers,
    body,
    source,
    user
  });
  const responseDoc = await CapturedResponse.create({
    request: requestDoc._id,
    statusCode: response.status,
    headers: responseHeaders,
    cookies: parseCookies(response.headers),
    body: text,
    responseTimeMs: Date.now() - started,
    sizeBytes: Buffer.byteLength(text)
  });
  return { request: requestDoc, response: responseDoc };
}
