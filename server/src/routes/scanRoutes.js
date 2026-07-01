import { Router } from 'express';
import { createScan, deleteScan, getScan, listScans, updateScan, exportScanPdf } from '../controllers/scanController.js';
import { protect } from '../middleware/auth.js';
import { authorizeWorkspace } from '../middleware/authorizeWorkspace.js';
import { optionalValidateUrl, requireFields, validateUrl } from '../middleware/validate.js';

export const scanRoutes = Router();

scanRoutes.use(protect);
scanRoutes.use(authorizeWorkspace());

scanRoutes.get('/', listScans);
scanRoutes.post('/', requireFields(['targetUrl']), validateUrl('targetUrl'), createScan);
scanRoutes.get('/:id', getScan);
scanRoutes.put('/:id', optionalValidateUrl('targetUrl'), updateScan);
scanRoutes.delete('/:id', deleteScan);
scanRoutes.get('/:id/export/pdf', exportScanPdf);
