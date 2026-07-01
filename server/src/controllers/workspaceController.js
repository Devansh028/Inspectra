import { asyncHandler } from '../utils/asyncHandler.js';
import * as workspaceService from '../services/workspaceService.js';

export const listWorkspaces = asyncHandler(async (req, res) => {
  const workspaces = await workspaceService.listWorkspaces(req.user._id);
  res.json({ success: true, workspaces });
});

export const createWorkspace = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.createWorkspace(req.user._id, req.body);
  res.status(201).json({ success: true, workspace });
});

export const getWorkspace = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.getWorkspace(req.user._id, req.params.id);
  res.json({ success: true, workspace });
});

export const updateWorkspace = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.updateWorkspace(req.user._id, req.params.id, req.body);
  res.json({ success: true, workspace });
});

export const deleteWorkspace = asyncHandler(async (req, res) => {
  await workspaceService.deleteWorkspace(req.user._id, req.params.id);
  res.json({ success: true });
});

export const addMember = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.addMember(req.user._id, req.params.id, req.body);
  res.json({ success: true, workspace });
});

export const updateMemberRole = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.updateMemberRole(req.user._id, req.params.id, req.params.userId, req.body.role);
  res.json({ success: true, workspace });
});

export const removeMember = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.removeMember(req.user._id, req.params.id, req.params.userId);
  res.json({ success: true, workspace });
});
