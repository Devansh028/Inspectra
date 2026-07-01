import { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { Building2, Check, ChevronDown, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

export function WorkspaceSwitcher({ sidebarOpen }) {
  const { workspaces, activeWorkspace, switchWorkspace, createWorkspace } = useWorkspace();
  const { addToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newWorkspaceName.trim()) return;
    try {
      await createWorkspace(newWorkspaceName);
      setNewWorkspaceName('');
      setIsCreating(false);
      setIsOpen(false);
      addToast('success', 'Workspace created successfully');
    } catch (error) {
      addToast('error', error.response?.data?.message || 'Failed to create workspace');
    }
  };

  if (!activeWorkspace) return null;

  return (
    <div className="relative mb-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex w-full items-center gap-3 rounded-xl border border-line/50 bg-surface/30 p-2 text-left transition-colors hover:bg-surface/60 ${!sidebarOpen && 'justify-center'}`}
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
          <Building2 size={18} />
        </div>
        
        <div className={`flex flex-1 items-center justify-between overflow-hidden ${!sidebarOpen && 'hidden'}`}>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-primary">{activeWorkspace.name}</p>
            <p className="text-[10px] uppercase tracking-wider text-secondary">Active Workspace</p>
          </div>
          <ChevronDown size={14} className="text-secondary" />
        </div>
      </button>

      <AnimatePresence>
        {isOpen && sidebarOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 top-full z-50 mt-2 w-64 rounded-xl border border-line bg-panel p-2 shadow-2xl"
            >
              <div className="mb-2 px-2 pb-2 pt-1 text-xs font-semibold text-secondary uppercase tracking-wider border-b border-line">
                Switch Workspace
              </div>
              
              <div className="max-h-60 overflow-y-auto custom-scrollbar">
                {workspaces.map(ws => (
                  <button
                    key={ws._id}
                    onClick={() => {
                      switchWorkspace(ws);
                      setIsOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg p-2 text-left text-sm text-primary transition-colors hover:bg-surface"
                  >
                    <span className="truncate">{ws.name}</span>
                    {activeWorkspace._id === ws._id && <Check size={14} className="text-accent" />}
                  </button>
                ))}
              </div>

              <div className="mt-2 border-t border-line pt-2">
                {isCreating ? (
                  <form onSubmit={handleCreate} className="flex items-center gap-2 p-1">
                    <input
                      type="text"
                      autoFocus
                      placeholder="Workspace name..."
                      value={newWorkspaceName}
                      onChange={e => setNewWorkspaceName(e.target.value)}
                      className="w-full rounded-md border border-line bg-surface px-2 py-1.5 text-sm text-primary outline-none focus:border-accent"
                    />
                    <button type="submit" className="shrink-0 rounded-md bg-accent p-1.5 text-white hover:bg-accent-hover">
                      <Plus size={16} />
                    </button>
                  </form>
                ) : (
                  <button
                    onClick={() => setIsCreating(true)}
                    className="flex w-full items-center gap-2 rounded-lg p-2 text-sm text-secondary transition-colors hover:bg-surface hover:text-primary"
                  >
                    <Plus size={16} />
                    <span>Create new workspace</span>
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
