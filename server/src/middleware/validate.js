import { ApiError } from '../utils/ApiError.js';

export function requireFields(fields) {
  return (req, _res, next) => {
    const missing = fields.filter((field) => req.body[field] === undefined || req.body[field] === '');
    if (missing.length) throw new ApiError(400, `Missing required fields: ${missing.join(', ')}`);
    next();
  };
}

export function validateUrl(field = 'url') {
  return (req, _res, next) => {
    try {
      const value = req.body[field] || req.query[field];
      if (!value) throw new Error('missing');
      const parsed = new URL(value);
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('unsupported protocol');
      next();
    } catch {
      throw new ApiError(400, `${field} must be a valid HTTP or HTTPS URL`);
    }
  };
}

export function optionalValidateUrl(field = 'url') {
  return (req, _res, next) => {
    const value = req.body[field] || req.query[field];
    if (!value) return next();
    try {
      const parsed = new URL(value);
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('unsupported protocol');
      return next();
    } catch {
      throw new ApiError(400, `${field} must be a valid HTTP or HTTPS URL`);
    }
  };
}
