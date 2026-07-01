import { CapturedRequest } from '../models/CapturedRequest.js';
import { Scan } from '../models/Scan.js';
import { ProjectService } from '../services/projectService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { emit } from '../socket/socketManager.js';

const projectService = new ProjectService();

export const listProjects = asyncHandler(async (req, res) => {
  const { query, page, limit } = req.query;
  const result = await projectService.getProjects(req.workspace._id, query, page, limit);
  res.json(new ApiResponse(200, result, 'Projects retrieved successfully'));
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.workspace._id, req.user._id, req.body);
  emit('dashboard:update', { type: 'project', project });
  res.status(201).json(new ApiResponse(201, { project }, 'Project created successfully'));
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectById(req.workspace._id, req.params.id);
  
  // We should ideally move this to a Request/Scan repository/service, but keeping it here for now
  const [requests, scans] = await Promise.all([
    CapturedRequest.find({ project: project._id, workspace: req.workspace._id }).sort({ createdAt: -1 }).limit(20),
    Scan.find({ project: project._id, workspace: req.workspace._id }).sort({ createdAt: -1 }).limit(20)
  ]);
  
  res.json(new ApiResponse(200, { project, requests, scans }, 'Project details retrieved'));
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.workspace._id, req.params.id, req.body, req.user._id);
  res.json(new ApiResponse(200, { project }, 'Project updated successfully'));
});

export const deleteProject = asyncHandler(async (req, res) => {
  await projectService.deleteProject(req.workspace._id, req.params.id, req.workspaceMember.role);
  res.json(new ApiResponse(200, null, 'Project deleted successfully'));
});

export const archiveProject = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectById(req.workspace._id, req.params.id);
  const status = project.status === 'archived' ? 'active' : 'archived';
  const updated = await projectService.updateProject(req.workspace._id, req.params.id, { status }, req.user._id);
  res.json(new ApiResponse(200, { project: updated }, `Project ${status} successfully`));
});
