import { Router } from 'express';
import { exportHistory, history, replay, start, status, stop } from '../controllers/proxyController.js';
import { protect } from '../middleware/auth.js';

export const proxyRoutes = Router();

proxyRoutes.use(protect);
proxyRoutes.get('/status', status);
proxyRoutes.post('/start', start);
proxyRoutes.post('/stop', stop);
proxyRoutes.get('/history', history);
proxyRoutes.get('/export', exportHistory);
proxyRoutes.post('/replay/:id', replay);
