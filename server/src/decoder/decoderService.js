import { ApiError } from '../utils/ApiError.js';

const htmlMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const htmlReverseMap = Object.fromEntries(Object.entries(htmlMap).map(([key, value]) => [value, key]));

export function transform({ action, input }) {
  const value = String(input ?? '');
  switch (action) {
    case 'base64-encode':
      return Buffer.from(value, 'utf8').toString('base64');
    case 'base64-decode':
      return Buffer.from(value, 'base64').toString('utf8');
    case 'url-encode':
      return encodeURIComponent(value);
    case 'url-decode':
      return decodeURIComponent(value);
    case 'hex-encode':
      return Buffer.from(value, 'utf8').toString('hex');
    case 'hex-decode':
      return Buffer.from(value.replace(/\s/g, ''), 'hex').toString('utf8');
    case 'html-encode':
      return value.replace(/[&<>"']/g, (char) => htmlMap[char]);
    case 'html-decode':
      return value.replace(/&(amp|lt|gt|quot|#39);/g, (entity) => htmlReverseMap[entity] || entity);
    case 'unicode-encode':
      return [...value].map((char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`).join('');
    case 'unicode-decode':
      return value.replace(/\\u([0-9a-fA-F]{4})/g, (_match, code) => String.fromCharCode(parseInt(code, 16)));
    default:
      throw new ApiError(400, 'Unsupported decoder action');
  }
}

export function decodeJwt(token) {
  const parts = String(token || '').split('.');
  if (parts.length < 2) throw new ApiError(400, 'JWT must include header and payload');
  const parse = (segment) => JSON.parse(Buffer.from(segment.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
  return { header: parse(parts[0]), payload: parse(parts[1]), signature: parts[2] || '' };
}
