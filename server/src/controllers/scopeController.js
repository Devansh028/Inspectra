import { TargetScope } from '../models/TargetScope.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const getScopeRules = asyncHandler(async (req, res) => {
  const rules = await TargetScope.find({ workspace: req.workspace.workspaceId }).sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, rules, 'Scope rules retrieved successfully'));
});

export const addScopeRule = asyncHandler(async (req, res) => {
  const rule = await TargetScope.create({
    ...req.body,
    workspace: req.workspace.workspaceId
  });
  res.status(201).json(new ApiResponse(201, rule, 'Scope rule added successfully'));
});

export const deleteScopeRule = asyncHandler(async (req, res) => {
  await TargetScope.findOneAndDelete({ _id: req.params.id, workspace: req.workspace.workspaceId });
  res.status(200).json(new ApiResponse(200, null, 'Scope rule deleted successfully'));
});

export const toggleScopeRule = asyncHandler(async (req, res) => {
  const rule = await TargetScope.findOne({ _id: req.params.id, workspace: req.workspace.workspaceId });
  if (!rule) {
    return res.status(404).json(new ApiResponse(404, null, 'Rule not found'));
  }
  rule.isActive = !rule.isActive;
  await rule.save();
  res.status(200).json(new ApiResponse(200, rule, 'Scope rule toggled successfully'));
});
