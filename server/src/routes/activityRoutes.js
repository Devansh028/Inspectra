import express from 'express';
import { protect } from '../middleware/auth.js';
import { authorizeWorkspace } from '../middleware/authorizeWorkspace.js';
import { listActivityLogs } from '../controllers/activityController.js';

const router = express.Router();

router.use(protect);
router.use(authorizeWorkspace());

router.get('/', listActivityLogs);

export const activityRoutes = router;
