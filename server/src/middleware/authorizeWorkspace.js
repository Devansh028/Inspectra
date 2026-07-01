import { Workspace } from '../models/Workspace.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Middleware to authorize workspace access.
 * Checks if the user is a member of the requested workspace, and optionally if they meet the required role.
 * 
 * Assumes the workspace ID is passed either in req.params.workspaceId, req.body.workspaceId, or req.query.workspaceId.
 * If the route works with a specific entity (like project), the controller must verify the entity belongs to the workspace.
 */
export const authorizeWorkspace = (requiredRoles = []) => {
  return asyncHandler(async (req, res, next) => {
    // Determine workspace ID from various sources
    const workspaceId = req.headers['x-workspace-id'] || req.params.workspaceId || req.body.workspaceId || req.query.workspaceId;

    if (!workspaceId) {
      throw new ApiError(400, 'Workspace ID is required (header: x-workspace-id)');
    }

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      throw new ApiError(404, 'Workspace not found');
    }

    // Check if the user is a member of the workspace
    const member = workspace.members.find(m => m.user.toString() === req.user._id.toString());
    
    if (!member) {
      throw new ApiError(403, 'You do not have access to this workspace');
    }

    // If specific roles are required, check against them
    if (requiredRoles.length > 0 && !requiredRoles.includes(member.role)) {
      throw new ApiError(403, `Requires one of the following roles: ${requiredRoles.join(', ')}`);
    }

    // Attach workspace and membership info to the request for downstream use
    req.workspace = workspace;
    req.workspaceMember = member;
    
    next();
  });
};
