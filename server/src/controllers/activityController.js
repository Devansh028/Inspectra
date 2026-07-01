import { ActivityLog } from '../models/ActivityLog.js';
import { emit } from '../socket/socketManager.js';

export const listActivityLogs = async (req, res) => {
  try {
    const { workspaceId } = req.workspace;
    const { page = 1, limit = 100, action } = req.query;

    const query = { workspace: workspaceId };
    if (action) query.action = action;

    const logs = await ActivityLog.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('user', 'name email role');

    const total = await ActivityLog.countDocuments(query);

    res.json({
      logs,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch activity logs' });
  }
};

export const logActivity = async (workspaceId, userId, action, resourceId = null, resourceType = null, metadata = {}) => {
  try {
    const log = new ActivityLog({
      workspace: workspaceId,
      user: userId,
      action,
      resourceId,
      resourceType,
      metadata
    });
    await log.save();
    
    // Broadcast via socket to system stream
    emit('activity', log, `workspace:${workspaceId}`);
    return log;
  } catch (err) {
    console.error('Failed to log activity:', err);
  }
};
