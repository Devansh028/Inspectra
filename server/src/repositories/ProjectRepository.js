import { Project } from '../models/Project.js';

export class ProjectRepository {
  async findById(id) {
    return Project.findById(id).populate('workspace');
  }

  async findWithPaginationAndSearch(workspaceId, query = '', page = 1, limit = 10) {
    const filter = { workspace: workspaceId };

    if (query) {
      filter.$text = { $search: query };
    }

    const skip = (page - 1) * limit;

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .sort(query ? { score: { $meta: 'textScore' } } : { updatedAt: -1 })
        .skip(skip)
        .limit(limit),
      Project.countDocuments(filter)
    ]);

    return {
      projects,
      total,
      page,
      pages: Math.ceil(total / limit)
    };
  }

  async create(projectData) {
    const project = new Project(projectData);
    return project.save();
  }

  async update(id, updateData) {
    return Project.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  }

  async delete(id) {
    return Project.findByIdAndDelete(id);
  }

  async logActivity(id, activityData) {
    return Project.findByIdAndUpdate(id, { $push: { activity: activityData } });
  }
}
