import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, Globe, Activity, Radio, ShieldAlert } from 'lucide-react';
import { Card } from '../components/Card.jsx';
import { LoadingSkeleton } from '../components/LoadingSkeleton.jsx';
import { useApiQuery } from '../hooks/useApiQuery.js';
import { formatDate } from '../utils/format.js';
import { motion } from 'framer-motion';

const MethodBadge = ({ method }) => {
  const colors = {
    GET: 'bg-info/10 text-info border-info/20',
    POST: 'bg-success/10 text-success border-success/20',
    PUT: 'bg-warning/10 text-warning border-warning/20',
    DELETE: 'bg-accent/10 text-accent border-accent/20',
    OPTIONS: 'bg-slate-500/10 text-slate-300 border-slate-500/20'
  };
  return (
    <span className={`px-2 py-0.5 rounded border text-[10px] font-bold tracking-wider ${colors[method] || colors.OPTIONS}`}>
      {method}
    </span>
  );
};

export function ProjectDetails() {
  const { id } = useParams();
  const { data, isLoading } = useApiQuery(['project', id], `/projects/${id}`);
  
  if (isLoading) return (
    <div className="space-y-6">
      <LoadingSkeleton rows={1} className="h-20 w-1/2 mb-6" />
      <div className="grid gap-4 lg:grid-cols-3">
        <LoadingSkeleton rows={3} className="h-64" />
        <LoadingSkeleton rows={3} className="h-64 lg:col-span-2" />
      </div>
      <LoadingSkeleton rows={2} className="h-48" />
    </div>
  );
  
  const { project, requests, scans } = data.data;
  
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col gap-2">
        <Link to="/projects" className="inline-flex items-center text-xs font-semibold uppercase tracking-widest text-secondary hover:text-accent transition-colors w-fit">
          <ChevronLeft size={14} className="mr-1" /> Back to Projects
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-primary flex items-center gap-3">
              {project.name}
              <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${project.status === 'archived' ? 'bg-surface text-secondary border border-line' : 'bg-success/10 text-success border border-success/20'}`}>
                {project.status}
              </span>
            </h1>
            <p className="text-secondary mt-1 flex items-center gap-2">
              <Globe size={14} /> {project.targetUrl}
            </p>
          </div>
        </div>
        {project.description && (
          <p className="text-sm text-secondary max-w-3xl mt-2 p-3 bg-surface border border-line rounded-md">
            {project.description}
          </p>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Recent Activity" noPadding>
          <div className="p-2 space-y-1 max-h-96 overflow-y-auto custom-scrollbar">
            {project.activity.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-secondary">
                <Activity size={32} className="mb-2 opacity-20" />
                <p className="text-sm">No activity recorded yet.</p>
              </div>
            ) : (
              project.activity.map((item, index) => (
                <div key={index} className="rounded-md border border-line bg-panel p-3">
                  <p className="text-sm text-primary">{item.message}</p>
                  <p className="text-[10px] text-secondary mt-1">{formatDate(item.createdAt)}</p>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card title="Captured Requests" className="lg:col-span-2" noPadding>
          <div className="p-2 space-y-1 max-h-96 overflow-y-auto custom-scrollbar">
            {requests.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-secondary h-full">
                <Radio size={48} className="mb-2 opacity-20" />
                <p className="text-sm">No traffic captured for this target.</p>
                <Link to="/proxy" className="mt-4 text-xs text-accent hover:underline">Go to Proxy Intercept →</Link>
              </div>
            ) : (
              requests.map((item) => (
                <div key={item._id} className="rounded-md border border-line bg-panel p-3 flex items-start gap-3 hover:border-line/80 transition-colors">
                  <div className="mt-0.5 shrink-0"><MethodBadge method={item.method} /></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-primary font-mono truncate" title={item.url}>{item.url}</p>
                    <p className="text-[10px] text-secondary mt-1">{formatDate(item.createdAt)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <Card title="Associated Scans" noPadding>
        <div className="p-2 space-y-1">
          {scans.length === 0 ? (
             <div className="flex flex-col items-center justify-center p-8 text-secondary">
               <ShieldAlert size={32} className="mb-2 opacity-20" />
               <p className="text-sm">No vulnerability scans run for this project.</p>
               <Link to="/scanner" className="mt-4 text-xs text-accent hover:underline">Start a New Scan →</Link>
             </div>
          ) : (
            scans.map((scan) => (
              <div key={scan._id} className="flex flex-col sm:flex-row sm:items-center justify-between rounded-md border border-line bg-panel p-4 gap-4 hover:border-line/80 transition-colors">
                <div className="flex items-center gap-3">
                  <ShieldAlert size={18} className="text-secondary" />
                  <div>
                    <span className="font-medium text-primary text-sm block">{scan.targetUrl}</span>
                    <span className="text-xs text-secondary">{formatDate(scan.createdAt)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {scan.findings && (
                    <span className="text-xs font-medium bg-ink px-2 py-1 rounded border border-line text-secondary">
                      {scan.findings.length} findings
                    </span>
                  )}
                  <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${scan.status === 'completed' ? 'bg-success/10 text-success border border-success/20' : 'bg-warning/10 text-warning border border-warning/20'}`}>
                    {scan.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </motion.div>
  );
}
