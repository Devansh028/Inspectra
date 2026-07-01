import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const allowedMimeTypes = new Set([
  'application/json',
  'application/pdf',
  'text/csv',
  'text/html',
  'text/plain',
  'application/octet-stream'
]);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },
  fileFilter: (_req, file, callback) => {
    if (allowedMimeTypes.has(file.mimetype)) return callback(null, true);
    return callback(new ApiError(400, `Unsupported upload type: ${file.mimetype}`));
  }
});
