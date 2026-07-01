import { Router } from 'express';
import { createRequest, deleteRequest, getRequest, listRequests, updateRequest } from '../controllers/requestController.js';
import { protect } from '../middleware/auth.js';
import { authorizeWorkspace } from '../middleware/authorizeWorkspace.js';
import { optionalValidateUrl, requireFields, validateUrl } from '../middleware/validate.js';

export const requestRoutes = Router();

requestRoutes.use(protect);
requestRoutes.use(authorizeWorkspace());

requestRoutes.get('/', listRequests);
requestRoutes.post('/', requireFields(['method', 'url']), validateUrl('url'), createRequest);
requestRoutes.get('/:id', getRequest);
requestRoutes.put('/:id', optionalValidateUrl('url'), updateRequest);
requestRoutes.delete('/:id', deleteRequest);
