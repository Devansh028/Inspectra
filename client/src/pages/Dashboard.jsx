import { Activity, Bug, FileText, FolderKanban, Radio, ShieldAlert } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card } from '../components/Card.jsx';
import { LoadingSkeleton } from '../components/LoadingSkeleton.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { useApiQuery } from '../hooks/useApiQuery.js';
import { useSocketEvents } from '../context/SocketContext.jsx';
import { formatDate } from '../utils/format.js';
import { motion } from 'framer-motion';

const colors = ['#EF4444', '#F59E0B', '#3B82F6', '#22C55E', '#9CA3AF'];

export function Dashboard() {
  const { data, isLoading } = useApiQuery('dashboard', '/dashboard');
  const { connected } = useSocketEvents();
  
  if (isLoading) return (
    <div className="space-y-6">
      <LoadingSkeleton rows={1} className="h-16 w-1/3 mb-6" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <LoadingSkeleton rows={1} className="h-28" />
        <LoadingSkeleton rows={1} className="h-28" />
        <LoadingSkeleton rows={1} className="h-28" />
        <LoadingSkeleton rows={1} className="h-28" />
        <LoadingSkeleton rows={1} className="h-28" />
      </div>
      <LoadingSkeleton rows={2} className="h-72" />
    </div>
  );
  
  const dashboardData = data?.data || {};
  const stats = dashboardData.stats || {};

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
        <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">Command Center</p>
        <h1 className="text-2xl font-bold text-primary">Overview Dashboard</h1>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        <StatCard delay={0.05} icon={FolderKanban} label="Active Projects" value={stats.projects || 0} tone="text-primary" />
        <StatCard delay={0.10} icon={Radio} label="Captured Requests" value={stats.requests || 0} tone="text-info" />
        <StatCard delay={0.15} icon={Activity} label="Total Scans" value={stats.scans || 0} tone="text-success" />
        <StatCard delay={0.20} icon={ShieldAlert} label="Vulnerabilities" value={stats.vulnerabilities || 0} tone="text-warning" />
        <StatCard delay={0.25} icon={FileText} label="Generated Reports" value={stats.reports || 0} tone="text-secondary" />
        
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="rounded-lg border border-line bg-panel p-4 flex flex-col justify-center items-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-gradient-to-br from-success to-transparent pointer-events-none"></div>
          <p className="text-xs text-secondary font-medium uppercase tracking-wider mb-2">Health Score</p>
          <div className="text-3xl font-black text-success drop-shadow-md">
            {stats.healthScore ?? 100}
            <span className="text-sm font-normal text-secondary ml-1">/ 100</span>
          </div>
          <p className="text-[10px] text-secondary mt-1 text-center">Based on open critical/high severity findings</p>
        </motion.div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Traffic Overview (Last 30 Days)">
          <div className="h-[280px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dashboardData.requestsOverTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgb(var(--color-line))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" stroke="rgb(var(--color-secondary))" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="rgb(var(--color-secondary))" fontSize={12} tickLine={false} axisLine={false} dx={-10} />
                <Tooltip 
                  contentStyle={{ background: 'rgb(var(--color-surface))', border: '1px solid rgb(var(--color-line))', borderRadius: '8px', color: 'rgb(var(--color-primary))' }} 
                  itemStyle={{ color: 'rgb(var(--color-accent))' }}
                />
                <Area type="monotone" dataKey="count" stroke="rgb(var(--color-accent))" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        
        <Card title="Severity Distribution">
          <div className="h-[280px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboardData.severity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="rgb(var(--color-line))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="rgb(var(--color-secondary))" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="rgb(var(--color-secondary))" fontSize={12} tickLine={false} axisLine={false} dx={-10} />
                <Tooltip 
                  contentStyle={{ background: 'rgb(var(--color-surface))', border: '1px solid rgb(var(--color-line))', borderRadius: '8px', color: 'rgb(var(--color-primary))' }} 
                  cursor={{ fill: 'rgb(var(--color-line))', opacity: 0.2 }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {dashboardData.severity?.map((_, index) => <Cell key={index} fill={colors[index]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="Recent Scan Activity" className="xl:col-span-2">
          <div className="space-y-2">
            {dashboardData.recentScans?.map((scan) => (
              <motion.div 
                whileHover={{ x: 2 }}
                key={scan._id} 
                className="flex items-center justify-between rounded-md bg-panel border border-line p-3 transition-colors hover:border-line/80"
              >
                <div>
                  <p className="font-medium text-primary text-sm">{scan.targetUrl}</p>
                  <p className="text-xs text-secondary mt-0.5">{formatDate(scan.createdAt)}</p>
                </div>
                <span className={`rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${scan.status === 'completed' ? 'bg-success/10 text-success border border-success/20' : 'bg-warning/10 text-warning border border-warning/20'}`}>
                  {scan.status}
                </span>
              </motion.div>
            ))}
          </div>
        </Card>
        <Card title="System Diagnostics">
          <div className="space-y-2">
            {Object.entries(dashboardData.systemStatus || {}).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between rounded-md bg-panel border border-line px-3 py-2 text-sm">
                <span className="capitalize text-secondary">{key}</span>
                <span className="font-semibold text-success flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-success"></span>
                  {String(value)}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between rounded-md bg-panel border border-line px-3 py-2 text-sm">
              <span className="capitalize text-secondary">Socket Connection</span>
              <span className={`font-semibold flex items-center gap-1.5 ${connected ? 'text-success' : 'text-error'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-success' : 'bg-error animate-pulse'}`}></span>
                {connected ? 'Live' : 'Disconnected'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Active Projects">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {dashboardData.recentProjects?.map((project) => (
            <motion.a 
              whileHover={{ y: -2 }}
              key={project._id} 
              href={`/projects/${project._id}`} 
              className="group block rounded-lg border border-line bg-panel p-4 transition-colors hover:border-accent/50 hover:bg-surface/50"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-primary group-hover:text-accent transition-colors">{project.name}</p>
                  <p className="mt-1 truncate text-xs text-secondary">{project.targetUrl}</p>
                </div>
                <FolderKanban size={18} className="text-line group-hover:text-accent transition-colors" />
              </div>
            </motion.a>
          ))}
        </div>
      </Card>
    </div>
  );
}
