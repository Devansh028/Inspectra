import { Router } from 'express';
import {
  decoderTransform,
  globalSearch,
  intruderStart,
  jwtDecode,
  logsList,
  reportDownload,
  reportsCreate,
  reportsList,
  repeaterSend,
  scannerGet,
  scannerList,
  scannerStart,
  updateSettings,
  intruderControl,
  intruderList,
  intruderGet
} from '../controllers/toolControllers.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/auth.js';
import { authorizeWorkspace } from '../middleware/authorizeWorkspace.js';
import { validateUrl } from '../middleware/validate.js';

export const toolRoutes = Router();

toolRoutes.use(protect);
toolRoutes.use(authorizeWorkspace());
toolRoutes.post('/repeater/send', validateUrl('url'), repeaterSend);
toolRoutes.post('/decoder/transform', decoderTransform);
toolRoutes.post('/decoder/jwt', jwtDecode);
toolRoutes.post('/scanner/start', validateUrl('targetUrl'), scannerStart);
toolRoutes.get('/scanner', scannerList);
toolRoutes.get('/scanner/:id', scannerGet);
toolRoutes.post('/intruder/start', intruderStart);
toolRoutes.post('/intruder/control', intruderControl);
toolRoutes.get('/intruder', intruderList);
toolRoutes.get('/intruder/:id', intruderGet);
toolRoutes.post('/reports', reportsCreate);
toolRoutes.get('/reports', reportsList);
toolRoutes.get('/reports/:id/download', reportDownload);
toolRoutes.get('/logs', authorize('admin', 'analyst'), logsList);
toolRoutes.get('/search', globalSearch);
toolRoutes.put('/settings', updateSettings);
