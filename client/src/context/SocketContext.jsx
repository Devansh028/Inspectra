import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext.jsx';
import { useWorkspace } from './WorkspaceContext.jsx';
import { useToast } from './ToastContext.jsx';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!user) return undefined;
    const newSocket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', { transports: ['websocket'] });
    setSocket(newSocket);
    const push = (event, payload) => setEvents((items) => [{ event, payload, at: new Date().toISOString() }, ...items].slice(0, 60));
    newSocket.on('notification', (payload) => {
      push('notification', payload);
      if (payload.message) {
        toast.notify(payload.message);
        
        // Native Desktop Notification
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(payload.title || 'Inspectra', {
            body: payload.message,
            icon: '/favicon.ico'
          });
        }
      }
    });
    ['proxy:capture', 'proxy:status', 'scanner:progress', 'intruder:progress', 'dashboard:update', 'log:new'].forEach((event) => {
      newSocket.on(event, (payload) => push(event, payload));
    });
    // Request permission on mount
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }

    return () => newSocket.disconnect();
  }, [user, toast]);

  useEffect(() => {
    if (socket && activeWorkspace) {
      socket.emit('joinWorkspace', activeWorkspace._id);
      return () => socket.emit('leaveWorkspace', activeWorkspace._id);
    }
  }, [socket, activeWorkspace]);

  const value = useMemo(() => ({ events }), [events]);
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocketEvents() {
  return useContext(SocketContext);
}
