import { ProjectRepository } from '../repositories/ProjectRepository.js';
import { ApiError } from '../utils/ApiResponse.js';

const projectRepository = new ProjectRepository();

export class ProjectService {
  async getProjects(workspaceId, query = '', page = 1, limit = 10) {
    return projectRepository.findWithPaginationAndSearch(workspaceId, query, parseInt(page, 10), parseInt(limit, 10));
  }

  async getProjectById(workspaceId, projectId) {
    const project = await projectRepository.findById(projectId);
    if (!project || project.workspace._id.toString() !== workspaceId.toString()) {
      throw new ApiError(404, 'Project not found in this workspace');
    }
    return project;
  }

  async createProject(workspaceId, userId, data) {
    const project = await projectRepository.create({
      ...data,
      workspace: workspaceId,
      activity: [{ type: 'system', message: 'Project created', actor: userId }]
    });
    return project;
  }

  async updateProject(workspaceId, projectId, updateData, userId) {
    await this.getProjectById(workspaceId, projectId); // verifies access
    
    const updated = await projectRepository.update(projectId, updateData);
    await projectRepository.logActivity(projectId, { type: 'system', message: 'Project settings updated', actor: userId });
    
    return updated;
  }

  async deleteProject(workspaceId, projectId, userRole) {
    await this.getProjectById(workspaceId, projectId);
    
    if (userRole !== 'owner' && userRole !== 'admin') {
      throw new ApiError(403, 'Only admins can delete projects');
    }

    await projectRepository.delete(projectId);
  }
}
