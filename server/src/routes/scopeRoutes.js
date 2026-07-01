import { Router } from 'express';
import { getScopeRules, addScopeRule, deleteScopeRule, toggleScopeRule } from '../controllers/scopeController.js';
import { protect } from '../middleware/auth.js';
import { authorizeWorkspace } from '../middleware/authorizeWorkspace.js';

export const scopeRoutes = Router();

scopeRoutes.use(protect);
scopeRoutes.use(authorizeWorkspace());

scopeRoutes.route('/')
  .get(getScopeRules)
  .post(addScopeRule);

scopeRoutes.route('/:id')
  .delete(deleteScopeRule)
  .patch(toggleScopeRule);
