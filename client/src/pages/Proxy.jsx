import { Download, Play, RotateCcw, Search, Square, Activity, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { JsonBlock } from '../components/JsonBlock.jsx';
import { LoadingSkeleton } from '../components/LoadingSkeleton.jsx';
import { SplitPane } from '../components/SplitPane.jsx';
import { api, errorMessage } from '../services/api.js';
import { useApiQuery } from '../hooks/useApiQuery.js';
import { useToast } from '../context/ToastContext.jsx';
import { bytes, formatDate } from '../utils/format.js';
import { motion, AnimatePresence } from 'framer-motion';

const methodColors = {
  GET: 'bg-info/10 text-info border-info/20',
  POST: 'bg-success/10 text-success border-success/20',
  PUT: 'bg-warning/10 text-warning border-warning/20',
  DELETE: 'bg-accent/10 text-accent border-accent/20',
  OPTIONS: 'bg-slate-500/10 text-slate-300 border-slate-500/20'
};

const MethodBadge = ({ method }) => (
  <span className={`px-2 py-0.5 rounded border text-[10px] font-bold tracking-wider ${methodColors[method] || methodColors.OPTIONS}`}>
    {method}
  </span>
);

const StatusBadge = ({ code }) => {
  let color = 'bg-slate-500/10 text-slate-300 border-slate-500/20';
  if (code >= 200 && code < 300) color = 'bg-success/10 text-success border-success/20';
  else if (code >= 300 && code < 400) color = 'bg-info/10 text-info border-info/20';
  else if (code >= 400 && code < 500) color = 'bg-warning/10 text-warning border-warning/20';
  else if (code >= 500) color = 'bg-accent/10 text-accent border-accent/20';
  
  return (
    <span className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${color}`}>
      {code}
    </span>
  );
};

export function Proxy() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const toast = useToast();
  const client = useQueryClient();
  
  const status = useApiQuery('proxy-status', '/proxy/status', { refetchInterval: 5000 });
  const history = useApiQuery(['proxy-history', search], `/proxy/history?search=${encodeURIComponent(search)}`, { refetchInterval: 4000 });
  
  const action = useMutation({
    mutationFn: (mode) => api.post(`/proxy/${mode}`, mode === 'start' ? { port: 8081 } : {}),
    onSuccess: () => { 
      client.invalidateQueries({ queryKey: ['proxy-status'] }); 
      toast.notify('Proxy status updated', 'success'); 
    },
    onError: (error) => toast.notify(errorMessage(error), 'error')
  });

  const replay = async (id) => {
    try {
      await api.post(`/proxy/replay/${id}`);
      toast.notify('Request replayed through Repeater', 'success');
    } catch (e) {
      toast.notify(errorMessage(e), 'error');
    }
  };

  const downloadCsv = async () => {
    try {
      const { data } = await api.get('/proxy/export?format=csv', { responseType: 'blob' });
      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'inspectra-captures.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.notify('Failed to export data', 'error');
    }
  };

  const isRunning = status.data?.status.running;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end flex-shrink-0">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">Traffic Interception</p>
          <h1 className="text-2xl font-bold text-primary flex items-center gap-3">
            HTTP Proxy
            {isRunning && (
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-success"></span>
              </span>
            )}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => action.mutate('start')} disabled={isRunning} className={isRunning ? '' : 'shadow-glow'}>
            <Play size={16} /> Start
          </Button>
          <Button size="sm" variant="secondary" onClick={() => action.mutate('stop')} disabled={!isRunning}>
            <Square size={16} /> Stop
          </Button>
          <Button size="sm" variant="ghost" onClick={downloadCsv} disabled={!history.data?.items.length}>
            <Download size={16} /> Export
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <SplitPane 
          initialLeftWidth={40}
          minWidth={25}
          leftPane={
            <div className="flex flex-col h-full">
              <div className="p-3 border-b border-line bg-panel/50 shrink-0">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-primary text-sm flex items-center gap-2">
                    <Activity size={14} className="text-accent" /> Proxy {isRunning ? 'Live' : 'Offline'} (Port {status.data?.status.port || 8081})
                  </span>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 text-secondary" size={16} />
                  <input 
                    className="field pl-9 h-9 text-xs" 
                    value={search} 
                    onChange={(e) => setSearch(e.target.value)} 
                    placeholder="Filter traffic..." 
                  />
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                {history.isLoading ? <div className="p-3"><LoadingSkeleton rows={5} /></div> : (
                  history.data?.items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 text-secondary">
                      <Activity size={32} className="mb-2 opacity-50" />
                      <p className="text-sm">No traffic captured yet.</p>
                    </div>
                  ) : (
                    history.data.items.map((item) => (
                      <button 
                        key={item._id} 
                        className={`w-full rounded-md border p-3 text-left transition-all hover:bg-surface focus:outline-none focus:ring-1 focus:ring-accent ${selected?._id === item._id ? 'bg-surface border-accent/50 shadow-glass' : 'bg-panel border-transparent'}`} 
                        onClick={() => setSelected(item)}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <MethodBadge method={item.method} />
                            {item.response && <StatusBadge code={item.response.statusCode} />}
                          </div>
                          <span className="text-[10px] text-secondary">{formatDate(item.createdAt)}</span>
                        </div>
                        <p className="truncate text-xs font-medium text-primary" title={item.url}>{item.url}</p>
                        {item.response && (
                          <div className="mt-2 flex gap-3 text-[10px] text-secondary">
                            <span>{bytes(item.response.sizeBytes)}</span>
                            <span>{item.response.responseTimeMs}ms</span>
                          </div>
                        )}
                      </button>
                    ))
                  )
                )}
              </div>
            </div>
          }
          rightPane={
            <div className="flex flex-col h-full w-full">
              <div className="absolute top-0 right-0 p-3 z-10">
                {selected && (
                  <Button size="sm" variant="secondary" onClick={() => replay(selected._id)} className="shadow-glow">
                    <RotateCcw size={14} /> Send to Repeater
                  </Button>
                )}
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
                <AnimatePresence mode="wait">
                  {selected ? (
                    <motion.div 
                      key={selected._id}
                      initial={{ opacity: 0, y: 5 }} 
                      animate={{ opacity: 1, y: 0 }} 
                      exit={{ opacity: 0 }}
                      className="flex flex-col space-y-4 pt-10"
                    >
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-secondary mb-2">Request</h3>
                        <div className="bg-panel rounded-md border border-line p-3 font-mono text-xs text-primary mb-3 truncate">
                          <span className="text-accent">{selected.method}</span> {selected.url}
                        </div>
                        <JsonBlock value={selected.headers} readOnly height={140} />
                        {selected.body && (
                          <div className="mt-3">
                            <p className="text-xs text-secondary mb-1">Body payload:</p>
                            <JsonBlock value={selected.body} language="text" readOnly height={120} />
                          </div>
                        )}
                      </div>

                      {selected.response && (
                        <div className="pt-2 border-t border-line/50">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-secondary">Response</h3>
                            <div className="flex gap-2">
                              <StatusBadge code={selected.response.statusCode} />
                              <span className="px-1.5 py-0.5 rounded bg-surface border border-line text-[10px] font-mono text-primary">{bytes(selected.response.sizeBytes)}</span>
                            </div>
                          </div>
                          <JsonBlock value={selected.response.headers} readOnly height={100} />
                          {selected.response.body && (
                            <div className="mt-3">
                              <JsonBlock value={selected.response.body} language="html" readOnly height={180} />
                            </div>
                          )}
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-secondary pt-20">
                      <ShieldAlert size={48} className="mb-4 opacity-20" />
                      <p className="text-sm font-medium text-slate-400">Traffic Inspector</p>
                      <p className="text-xs text-slate-500 mt-2 text-center max-w-sm">Select a captured request to inspect its contents</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          }
        />
      </div>
    </motion.div>
  );
}
