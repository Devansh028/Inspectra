import { Router } from 'express';
import {
  listCollectionItems,
  createCollectionItem,
  getCollectionItem,
  updateCollectionItem,
  deleteCollectionItem
} from '../controllers/collectionController.js';
import { protect } from '../middleware/auth.js';
import { authorizeWorkspace } from '../middleware/authorizeWorkspace.js';
import { requireFields } from '../middleware/validate.js';

export const collectionRoutes = Router();

collectionRoutes.use(protect);
collectionRoutes.use(authorizeWorkspace());

collectionRoutes.get('/', listCollectionItems);
collectionRoutes.post('/', requireFields(['name', 'type']), createCollectionItem);
collectionRoutes.get('/:id', getCollectionItem);
collectionRoutes.put('/:id', updateCollectionItem);
collectionRoutes.delete('/:id', deleteCollectionItem);
