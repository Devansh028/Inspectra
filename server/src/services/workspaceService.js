import { Workspace } from '../models/Workspace.js';
import { ApiError } from '../utils/ApiError.js';
import { User } from '../models/User.js';

export async function createWorkspace(userId, payload) {
  const workspace = await Workspace.create({
    name: payload.name,
    owner: userId,
    members: [{ user: userId, role: 'owner' }]
  });
  return workspace;
}

export async function getWorkspace(userId, workspaceId) {
  const workspace = await Workspace.findById(workspaceId).populate('members.user', 'name email avatar');
  if (!workspace) throw new ApiError(404, 'Workspace not found');
  
  const isMember = workspace.members.some(m => m.user._id.toString() === userId.toString());
  if (!isMember) throw new ApiError(403, 'You do not have access to this workspace');
  
  return workspace;
}

export async function listWorkspaces(userId) {
  return Workspace.find({ 'members.user': userId }).populate('owner', 'name email');
}

export async function updateWorkspace(userId, workspaceId, payload) {
  const workspace = await getWorkspace(userId, workspaceId);
  const member = workspace.members.find(m => m.user._id.toString() === userId.toString());
  
  if (member.role !== 'owner' && member.role !== 'admin') {
    throw new ApiError(403, 'Only admins can update workspace settings');
  }

  if (payload.name) workspace.name = payload.name;
  if (payload.settings) workspace.settings = { ...workspace.settings, ...payload.settings };

  await workspace.save();
  return workspace;
}

export async function addMember(userId, workspaceId, payload) {
  const workspace = await getWorkspace(userId, workspaceId);
  const adminMember = workspace.members.find(m => m.user._id.toString() === userId.toString());
  
  if (adminMember.role !== 'owner' && adminMember.role !== 'admin') {
    throw new ApiError(403, 'Only admins can invite members');
  }

  const userToAdd = await User.findOne({ email: payload.email });
  if (!userToAdd) throw new ApiError(404, 'User not found with this email');

  const existingMember = workspace.members.find(m => m.user._id.toString() === userToAdd._id.toString());
  if (existingMember) throw new ApiError(400, 'User is already a member');

  workspace.members.push({ user: userToAdd._id, role: payload.role || 'viewer' });
  await workspace.save();
  return workspace.populate('members.user', 'name email avatar');
}

export async function updateMemberRole(userId, workspaceId, targetUserId, role) {
  const workspace = await getWorkspace(userId, workspaceId);
  const adminMember = workspace.members.find(m => m.user._id.toString() === userId.toString());
  
  if (adminMember.role !== 'owner' && adminMember.role !== 'admin') {
    throw new ApiError(403, 'Only admins can update roles');
  }

  const targetMember = workspace.members.find(m => m.user._id.toString() === targetUserId.toString());
  if (!targetMember) throw new ApiError(404, 'Member not found');
  
  if (targetMember.role === 'owner' && adminMember.role !== 'owner') {
    throw new ApiError(403, 'Only the owner can modify another owner');
  }

  targetMember.role = role;
  await workspace.save();
  return workspace.populate('members.user', 'name email avatar');
}

export async function removeMember(userId, workspaceId, targetUserId) {
  const workspace = await getWorkspace(userId, workspaceId);
  const adminMember = workspace.members.find(m => m.user._id.toString() === userId.toString());
  
  if (adminMember.role !== 'owner' && adminMember.role !== 'admin') {
    throw new ApiError(403, 'Only admins can remove members');
  }
  
  if (workspace.owner.toString() === targetUserId.toString()) {
    throw new ApiError(400, 'Cannot remove the workspace owner');
  }

  workspace.members = workspace.members.filter(m => m.user._id.toString() !== targetUserId.toString());
  await workspace.save();
  return workspace.populate('members.user', 'name email avatar');
}

export async function deleteWorkspace(userId, workspaceId) {
  const workspace = await getWorkspace(userId, workspaceId);
  
  if (workspace.owner.toString() !== userId.toString()) {
    throw new ApiError(403, 'Only the workspace owner can delete the workspace');
  }

  await Workspace.findByIdAndDelete(workspaceId);
  return true;
}
