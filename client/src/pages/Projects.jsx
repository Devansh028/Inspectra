import { Archive, FolderKanban, Plus, Search, Trash2, Globe, Calendar, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { LoadingSkeleton } from '../components/LoadingSkeleton.jsx';
import { api, errorMessage } from '../services/api.js';
import { useApiQuery } from '../hooks/useApiQuery.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate } from '../utils/format.js';
import { motion, AnimatePresence } from 'framer-motion';

export function Projects() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState({ name: '', targetUrl: '', description: '' });
  const toast = useToast();
  const client = useQueryClient();
  
  const { data, isLoading } = useApiQuery(['projects', search, page], `/projects?search=${encodeURIComponent(search)}&page=${page}&limit=10`);
  
  const create = useMutation({
    mutationFn: (payload) => api.post('/projects', payload),
    onSuccess: () => {
      setForm({ name: '', targetUrl: '', description: '' });
      client.invalidateQueries({ queryKey: ['projects'] });
      toast.notify('Project created successfully', 'success');
    },
    onError: (error) => toast.notify(errorMessage(error), 'error')
  });

  const mutateProject = async (id, action) => {
    try {
      const response = await api[action === 'archive' ? 'patch' : 'delete'](`/projects/${id}${action === 'archive' ? '/archive' : ''}`);
      client.invalidateQueries({ queryKey: ['projects'] });
      
      let message = 'deleted';
      if (action === 'archive') {
        message = response.data?.data?.project?.status === 'archived' ? 'archived' : 'unarchived';
      }
      
      toast.notify(`Project ${message}`, 'success');
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">Scope</p>
          <h1 className="text-2xl font-bold text-primary">Projects</h1>
        </div>
        <div className="relative w-full lg:w-96">
          <Search className="absolute left-3 top-2.5 text-secondary" size={16} />
          <input 
            className="field pl-9 h-10 w-full bg-panel focus:bg-surface transition-colors" 
            value={search} 
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} 
            placeholder="Search projects by name or target..." 
          />
        </div>
      </div>
      
      <Card title="Create New Project">
        <form className="grid gap-4 lg:grid-cols-[1fr_1.5fr_2fr_auto] items-start" onSubmit={(e) => { e.preventDefault(); create.mutate(form); }}>
          <div>
            <label className="label">Project Name</label>
            <input className="field" placeholder="e.g. Acme Corp External" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="label">Target Scope</label>
            <input className="field" placeholder="e.g. https://target.example.com" value={form.targetUrl} onChange={(e) => setForm({ ...form, targetUrl: e.target.value })} required />
          </div>
          <div>
            <label className="label">Description (Optional)</label>
            <input className="field" placeholder="Brief details about the project..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="pt-[26px]">
            <Button disabled={create.isPending || !form.name || !form.targetUrl} className="w-full shadow-glow">
              <Plus size={16} /> {create.isPending ? 'Creating...' : 'Create'}
            </Button>
          </div>
        </form>
      </Card>
      
      <Card title="Project Inventory" noPadding>
        {isLoading ? <div className="p-5"><LoadingSkeleton rows={5} /></div> : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="text-[10px] uppercase font-bold text-secondary bg-panel border-b border-line">
                <tr>
                  <th className="p-4 w-1/4">Name</th>
                  <th className="p-4 w-1/3">Target Scope</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Last Updated</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/50">
                <AnimatePresence>
                  {data?.data?.projects?.length === 0 ? (
                    <tr>
                      <td colSpan="5">
                        <div className="flex flex-col items-center justify-center py-12 text-secondary">
                          <FolderKanban size={48} className="mb-4 opacity-20" />
                          <p className="text-sm font-medium text-slate-400">No projects found</p>
                          <p className="text-xs mt-1 text-center">Create your first project above to get started.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    data?.data?.projects?.map((project) => (
                      <motion.tr 
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        key={project._id} 
                        className="group hover:bg-surface/50 transition-colors"
                      >
                        <td className="p-4">
                          <Link to={`/projects/${project._id}`} className="font-semibold text-primary hover:text-accent transition-colors flex items-center gap-2">
                            <FolderKanban size={16} className="text-secondary group-hover:text-accent" />
                            {project.name}
                          </Link>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2 text-secondary">
                            <Globe size={14} />
                            <span className="truncate max-w-[300px]" title={project.targetUrl}>{project.targetUrl}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${project.status === 'archived' ? 'bg-surface text-secondary border border-line' : 'bg-success/10 text-success border border-success/20'}`}>
                            {project.status === 'active' && <span className="w-1.5 h-1.5 rounded-full bg-success"></span>}
                            {project.status}
                          </span>
                        </td>
                        <td className="p-4">
                           <div className="flex items-center gap-2 text-xs text-secondary">
                             <Calendar size={14} />
                             {formatDate(project.updatedAt)}
                           </div>
                        </td>
                        <td className="p-4">
                          <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              title={project.status === 'archived' ? 'Unarchive' : 'Archive'} 
                              className="rounded p-2 text-secondary hover:bg-surface hover:text-primary transition-colors" 
                              onClick={() => mutateProject(project._id, 'archive')}
                            >
                              {project.status === 'archived' ? <CheckCircle2 size={16} /> : <Archive size={16} />}
                            </button>
                            <button 
                              title="Delete permanently" 
                              className="rounded p-2 text-secondary hover:bg-red-900/50 hover:text-red-400 transition-colors" 
                              onClick={() => {
                                if(window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
                                  mutateProject(project._id, 'delete');
                                }
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </AnimatePresence>
              </tbody>
            </table>
            
            {data?.data?.pages > 1 && (
              <div className="flex items-center justify-between p-4 border-t border-line bg-panel">
                <span className="text-xs text-secondary">
                  Showing page {data.data.page} of {data.data.pages} (Total: {data.data.total})
                </span>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="h-8 text-xs py-0 px-3"
                    disabled={data.data.page <= 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-8 text-xs py-0 px-3"
                    disabled={data.data.page >= data.data.pages}
                    onClick={() => setPage(p => Math.min(data.data.pages, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </motion.div>
  );
}
