import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Trash2, CheckCircle2, AlertCircle, Info, ShieldAlert, X } from 'lucide-react';
import { api, errorMessage } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { useSocketEvents } from '../context/SocketContext.jsx';
import { Card } from '../components/Card.jsx';
import { Button } from '../components/Button.jsx';

export function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const socket = useSocketEvents();

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Listen for new notifications in real-time
  useEffect(() => {
    if (socket?.events?.length > 0) {
      const latest = socket.events[0];
      if (latest.event === 'notification') {
        setNotifications(prev => [latest.data, ...prev]);
      }
    }
  }, [socket.events]);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.notify('All marked as read', 'success');
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    }
  };

  const clearAll = async () => {
    if (!window.confirm('Clear all notifications?')) return;
    try {
      await api.delete('/notifications');
      setNotifications([]);
      toast.notify('Notifications cleared', 'success');
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n._id !== id));
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle2 size={18} className="text-success" />;
      case 'warning': return <AlertCircle size={18} className="text-warning" />;
      case 'error': return <ShieldAlert size={18} className="text-accent" />;
      default: return <Info size={18} className="text-info" />;
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">Monitoring</p>
          <h1 className="text-2xl font-bold text-primary">Notification Center</h1>
        </div>
        <div className="flex gap-2">
          <Button onClick={markAllAsRead} className="btn-secondary">
            <CheckCircle2 size={16} /> Mark all read
          </Button>
          <Button onClick={clearAll} className="bg-surface border border-line text-accent hover:bg-accent/10">
            <Trash2 size={16} /> Clear All
          </Button>
        </div>
      </div>

      <Card noPadding className="min-h-[500px]">
        {loading ? (
          <div className="flex justify-center p-12 text-secondary">Loading...</div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-24 text-secondary">
            <Bell size={48} className="mb-4 opacity-20" />
            <p className="text-lg font-medium text-slate-400">All caught up!</p>
            <p className="text-sm">You have no new notifications.</p>
          </div>
        ) : (
          <div className="divide-y divide-line/50">
            <AnimatePresence>
              {notifications.map((notif) => (
                <motion.div 
                  key={notif._id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`p-4 flex gap-4 transition-colors hover:bg-surface/30 ${!notif.isRead ? 'bg-surface/50' : ''}`}
                >
                  <div className="mt-1">{getIcon(notif.type)}</div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <h4 className={`text-sm font-semibold ${!notif.isRead ? 'text-primary' : 'text-secondary'}`}>
                        {notif.title}
                      </h4>
                      <span className="text-[10px] text-secondary font-medium">
                        {new Date(notif.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-secondary mt-1">{notif.message}</p>
                    <div className="mt-2 flex gap-2">
                      <span className="badge badge-info">{notif.category}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 items-end opacity-0 group-hover:opacity-100 transition-opacity" style={{ opacity: 1 }}>
                    {!notif.isRead && (
                      <button onClick={() => markAsRead(notif._id)} className="text-xs text-info hover:text-blue-400 font-medium">
                        Mark read
                      </button>
                    )}
                    <button onClick={() => deleteNotification(notif._id)} className="text-secondary hover:text-accent">
                      <X size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
