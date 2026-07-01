import { Notification } from '../models/Notification.js';
import { emit } from '../socket/socketManager.js';

export const listNotifications = async (req, res) => {
  try {
    const { workspaceId } = req.workspace;
    const { page = 1, limit = 50, isRead, category } = req.query;

    const query = { workspace: workspaceId };
    if (isRead !== undefined) query.isRead = isRead === 'true';
    if (category) query.category = category;

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({ workspace: workspaceId, isRead: false });

    res.json({
      notifications,
      total,
      unreadCount,
      page: Number(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

export const markAsRead = async (req, res) => {
  try {
    const { workspaceId } = req.workspace;
    const { id } = req.params;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, workspace: workspaceId },
      { isRead: true },
      { new: true }
    );

    if (!notification) return res.status(404).json({ error: 'Notification not found' });
    res.json(notification);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update notification' });
  }
};

export const markAllAsRead = async (req, res) => {
  try {
    const { workspaceId } = req.workspace;
    await Notification.updateMany({ workspace: workspaceId, isRead: false }, { isRead: true });
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update notifications' });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    const { workspaceId } = req.workspace;
    const { id } = req.params;
    await Notification.findOneAndDelete({ _id: id, workspace: workspaceId });
    res.json({ message: 'Notification deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete notification' });
  }
};

export const clearAll = async (req, res) => {
  try {
    const { workspaceId } = req.workspace;
    await Notification.deleteMany({ workspace: workspaceId });
    res.json({ message: 'All notifications cleared' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear notifications' });
  }
};

export const createSystemNotification = async (workspaceId, title, message, category = 'system', type = 'info', link = null) => {
  try {
    const notif = new Notification({
      workspace: workspaceId,
      title,
      message,
      category,
      type,
      link
    });
    await notif.save();
    
    emit('notification', notif, `workspace:${workspaceId}`);
    return notif;
  } catch (err) {
    console.error('Failed to create system notification:', err);
  }
};
