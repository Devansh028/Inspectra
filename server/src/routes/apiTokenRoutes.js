import { Router } from 'express';
import { createToken, listTokens, revokeToken } from '../controllers/apiTokenController.js';
import { protect } from '../middleware/auth.js';

export const apiTokenRoutes = Router();

apiTokenRoutes.use(protect); // All routes require authentication

apiTokenRoutes.post('/', createToken);
apiTokenRoutes.get('/', listTokens);
apiTokenRoutes.delete('/:id', revokeToken);
