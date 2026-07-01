import { SiteMapNode } from '../models/SiteMapNode.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const getSiteMap = asyncHandler(async (req, res) => {
  // Return the entire tree for the workspace
  const nodes = await SiteMapNode.find({ workspace: req.workspace.workspaceId }).sort({ url: 1 });
  res.status(200).json(new ApiResponse(200, nodes, 'Site map retrieved successfully'));
});

// A helper to quickly add a node, typically called internally by Proxy/Scanner, but we'll expose an endpoint for manual additions or tests
export const addSiteMapNode = asyncHandler(async (req, res) => {
  const node = await SiteMapNode.create({
    ...req.body,
    workspace: req.workspace.workspaceId
  });
  res.status(201).json(new ApiResponse(201, node, 'Node added to site map'));
});
