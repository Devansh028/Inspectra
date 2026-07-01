import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api.js';
import { useAuth } from './AuthContext.jsx';

const WorkspaceContext = createContext();

export function WorkspaceProvider({ children }) {
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspace, setActiveWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadWorkspaces();
    } else {
      setWorkspaces([]);
      setActiveWorkspace(null);
      setLoading(false);
    }
  }, [user]);

  const loadWorkspaces = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/workspaces');
      if (data.success) {
        setWorkspaces(data.workspaces);
        
        // Load active workspace from localStorage or fallback to first
        const savedId = localStorage.getItem('inspectra.activeWorkspaceId');
        const defaultWs = savedId ? data.workspaces.find(w => w._id === savedId) : null;
        
        if (defaultWs) {
          switchWorkspace(defaultWs);
        } else if (data.workspaces.length > 0) {
          switchWorkspace(data.workspaces[0]);
        }
      }
    } catch (error) {
      console.error('Failed to load workspaces:', error);
    } finally {
      setLoading(false);
    }
  };

  const switchWorkspace = (workspace) => {
    setActiveWorkspace(workspace);
    localStorage.setItem('inspectra.activeWorkspaceId', workspace._id);
    // Setup Axios interceptor to append x-workspace-id header globally
    api.defaults.headers.common['x-workspace-id'] = workspace._id;
  };

  const createWorkspace = async (name) => {
    const { data } = await api.post('/workspaces', { name });
    if (data.success) {
      setWorkspaces(prev => [...prev, data.workspace]);
      switchWorkspace(data.workspace);
      return data.workspace;
    }
    throw new Error('Failed to create workspace');
  };

  return (
    <WorkspaceContext.Provider value={{
      workspaces,
      activeWorkspace,
      switchWorkspace,
      createWorkspace,
      refreshWorkspaces: loadWorkspaces,
      loading
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}
