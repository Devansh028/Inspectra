import { Router } from 'express';
import { archiveProject, createProject, deleteProject, getProject, listProjects, updateProject } from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';
import { authorizeWorkspace } from '../middleware/authorizeWorkspace.js';
import { optionalValidateUrl, requireFields, validateUrl } from '../middleware/validate.js';

export const projectRoutes = Router();

projectRoutes.use(protect);
projectRoutes.use(authorizeWorkspace()); // Enforces workspace scoping for all routes

projectRoutes.get('/', listProjects);
projectRoutes.post('/', requireFields(['name', 'targetUrl']), validateUrl('targetUrl'), createProject);
projectRoutes.get('/:id', getProject);
projectRoutes.put('/:id', optionalValidateUrl('targetUrl'), updateProject);
projectRoutes.delete('/:id', deleteProject);
projectRoutes.patch('/:id/archive', archiveProject);
