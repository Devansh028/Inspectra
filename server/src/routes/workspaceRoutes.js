import { Router } from 'express';
import {
  listWorkspaces,
  createWorkspace,
  getWorkspace,
  updateWorkspace,
  deleteWorkspace,
  addMember,
  updateMemberRole,
  removeMember
} from '../controllers/workspaceController.js';
import { protect } from '../middleware/auth.js';
import { requireFields } from '../middleware/validate.js';

export const workspaceRoutes = Router();

workspaceRoutes.use(protect);

workspaceRoutes.get('/', listWorkspaces);
workspaceRoutes.post('/', requireFields(['name']), createWorkspace);
workspaceRoutes.get('/:id', getWorkspace);
workspaceRoutes.put('/:id', updateWorkspace);
workspaceRoutes.delete('/:id', deleteWorkspace);

// Member management
workspaceRoutes.post('/:id/members', requireFields(['email']), addMember);
workspaceRoutes.put('/:id/members/:userId', requireFields(['role']), updateMemberRole);
workspaceRoutes.delete('/:id/members/:userId', removeMember);
