import { Router } from 'express';
import { createUser, deleteUser, getUser, listUsers, updateUser } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';
import { requireFields } from '../middleware/validate.js';

export const userRoutes = Router();

userRoutes.use(protect, authorize('admin'));
userRoutes.get('/', listUsers);
userRoutes.post('/', requireFields(['name', 'email', 'password']), createUser);
userRoutes.get('/:id', getUser);
userRoutes.put('/:id', updateUser);
userRoutes.delete('/:id', deleteUser);
