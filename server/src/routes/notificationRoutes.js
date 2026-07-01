import express from 'express';
import { protect } from '../middleware/auth.js';
import { authorizeWorkspace } from '../middleware/authorizeWorkspace.js';
import { listNotifications, markAsRead, markAllAsRead, deleteNotification, clearAll } from '../controllers/notificationController.js';

const router = express.Router();

router.use(protect);
router.use(authorizeWorkspace());

router.get('/', listNotifications);
router.put('/read-all', markAllAsRead);
router.put('/:id/read', markAsRead);
router.delete('/', clearAll);
router.delete('/:id', deleteNotification);

export const notificationRoutes = router;
