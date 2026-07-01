import { Router } from 'express';
import { createResponse, deleteResponse, getResponse, listResponses, updateResponse } from '../controllers/responseController.js';
import { protect } from '../middleware/auth.js';
import { authorizeWorkspace } from '../middleware/authorizeWorkspace.js';
import { requireFields } from '../middleware/validate.js';

export const responseRoutes = Router();

responseRoutes.use(protect);
responseRoutes.use(authorizeWorkspace());

responseRoutes.get('/', listResponses);
responseRoutes.post('/', requireFields(['request']), createResponse);
responseRoutes.get('/:id', getResponse);
responseRoutes.put('/:id', updateResponse);
responseRoutes.delete('/:id', deleteResponse);
