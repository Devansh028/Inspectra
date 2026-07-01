import { Router } from 'express';
import { dashboard } from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';
import { authorizeWorkspace } from '../middleware/authorizeWorkspace.js';

export const dashboardRoutes = Router();
dashboardRoutes.use(protect);
dashboardRoutes.use(authorizeWorkspace());
dashboardRoutes.get('/', dashboard);
