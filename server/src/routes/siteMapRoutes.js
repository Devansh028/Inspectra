import { Router } from 'express';
import { getSiteMap, addSiteMapNode } from '../controllers/siteMapController.js';
import { protect } from '../middleware/auth.js';
import { authorizeWorkspace } from '../middleware/authorizeWorkspace.js';

export const siteMapRoutes = Router();

siteMapRoutes.use(protect);
siteMapRoutes.use(authorizeWorkspace());

siteMapRoutes.route('/')
  .get(getSiteMap)
  .post(addSiteMapNode);
