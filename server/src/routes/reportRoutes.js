import { Router } from 'express';
import { createReport, deleteReport, downloadReport, getReport, listReports, updateReport } from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';
import { authorizeWorkspace } from '../middleware/authorizeWorkspace.js';
import { upload } from '../middleware/upload.js';
import { requireFields } from '../middleware/validate.js';

export const reportRoutes = Router();

reportRoutes.use(protect);
reportRoutes.use(authorizeWorkspace());

reportRoutes.get('/', listReports);
reportRoutes.post('/', upload.single('file'), requireFields(['title', 'format']), createReport);
reportRoutes.get('/:id', getReport);
reportRoutes.get('/:id/download', downloadReport);
reportRoutes.put('/:id', upload.single('file'), updateReport);
reportRoutes.delete('/:id', deleteReport);
