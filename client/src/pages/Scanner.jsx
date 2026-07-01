import { PlayCircle, ShieldAlert, Target, Search, Activity, Download } from 'lucide-react';
import { useState, useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { LoadingSkeleton } from '../components/LoadingSkeleton.jsx';
import { SeverityBadge } from '../components/SeverityBadge.jsx';
import { api, errorMessage } from '../services/api.js';
import { useApiQuery } from '../hooks/useApiQuery.js';
import { useToast } from '../context/ToastContext.jsx';
import { useSocketEvents } from '../context/SocketContext.jsx';
import { formatDate } from '../utils/format.js';
import { motion, AnimatePresence } from 'framer-motion';

export function Scanner() {
  const [targetUrl, setTargetUrl] = useState('https://example.com');
  const [selected, setSelected] = useState(null);
  const toast = useToast();
  const client = useQueryClient();
  const { events } = useSocketEvents();
  
  const scans = useApiQuery('scans', '/tools/scanner', { refetchInterval: 5000 });
  
  const run = useMutation({
    mutationFn: () => api.post('/tools/scanner/start', { targetUrl }),
    onSuccess: ({ data }) => { 
      setSelected(data.scan); 
      client.invalidateQueries({ queryKey: ['scans'] }); 
      toast.notify('Scan initiated successfully', 'success'); 
    },
    onError: (error) => toast.notify(errorMessage(error), 'error')
  });

  const latestEvent = useMemo(() => {
    return events.find(e => e.event === 'scanner:progress' && e.payload._id === selected?._id)?.payload;
  }, [events, selected]);

  const activeScan = latestEvent || selected;
  const isRunning = activeScan?.status === 'running';

  const handleDownloadPdf = async () => {
    try {
      toast.notify('Generating PDF...', 'info');
      const response = await api.get(`/tools/scanner/${activeScan._id}/export/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `inspectra-scan-${activeScan._id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      toast.notify('PDF generated successfully', 'success');
    } catch (err) {
      toast.notify('Failed to generate PDF', 'error');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 h-full flex flex-col">
      <div className="flex-shrink-0">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">Assessment</p>
        <h1 className="text-2xl font-bold text-primary">Vulnerability Scanner</h1>
      </div>
      
      <Card title="Initiate New Scan" className="flex-shrink-0" action={
        <Button disabled={run.isPending} onClick={() => run.mutate()} className="shadow-glow">
          {run.isPending ? <Search size={16} className="animate-spin" /> : <PlayCircle size={16} />}
          {run.isPending ? 'Initiating...' : 'Start Scan'}
        </Button>
      }>
        <div className="flex items-center gap-3 relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary pointer-events-none">
            <Target size={18} />
          </div>
          <input 
            className="field pl-10" 
            value={targetUrl} 
            onChange={(e) => setTargetUrl(e.target.value)} 
            placeholder="Enter target URL (e.g. https://example.com)"
            onKeyDown={(e) => e.key === 'Enter' && !run.isPending && run.mutate()}
          />
        </div>
      </Card>
      
      <div className="flex-1 grid gap-4 xl:grid-cols-[40%_60%] min-h-0">
        <Card title="Scan History" className="flex flex-col h-full" noPadding>
          <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
            {scans.isLoading ? <div className="p-3"><LoadingSkeleton rows={4} /></div> : (
              scans.data?.scans?.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-secondary">
                  <ShieldAlert size={32} className="mb-2 opacity-50" />
                  <p className="text-sm">No scans performed yet.</p>
                </div>
              ) : (
                scans.data.scans.map((scan) => (
                  <button 
                    key={scan._id} 
                    className={`w-full rounded-md border p-3 text-left transition-all hover:bg-surface focus:outline-none focus:ring-1 focus:ring-accent ${activeScan?._id === scan._id ? 'bg-surface border-accent/50 shadow-glass' : 'bg-panel border-transparent'}`} 
                    onClick={() => setSelected(scan)}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="truncate font-semibold text-primary text-sm max-w-[70%]">{scan.targetUrl}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${scan.status === 'completed' ? 'bg-success/10 text-success border border-success/20' : (scan.status === 'running' ? 'bg-info/10 text-info border border-info/20 animate-pulse' : 'bg-warning/10 text-warning border border-warning/20')}`}>
                        {scan.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-secondary mt-2">
                      <span>{formatDate(scan.createdAt)}</span>
                      <span className="font-medium bg-ink px-1.5 py-0.5 rounded border border-line">{scan.findings?.length || 0} findings</span>
                    </div>
                  </button>
                ))
              )
            )}
          </div>
        </Card>

        <Card title="Assessment Findings" className="flex flex-col h-full" noPadding action={
          activeScan && activeScan.status !== 'running' && (
            <Button onClick={handleDownloadPdf} className="px-3 py-1.5 text-xs bg-ink border border-line text-secondary hover:text-primary hover:border-accent/50 transition-all flex items-center gap-1">
              <Download size={14} /> Export PDF
            </Button>
          )
        }>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar flex flex-col">
            {isRunning && (
              <div className="bg-surface border border-line rounded-lg p-4 mb-4 shadow-sm shrink-0">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-info flex items-center gap-2">
                    <Activity size={16} className="animate-pulse" />
                    Scan in Progress
                  </h3>
                  <span className="font-mono text-xs font-bold text-info">{activeScan.progress || 0}%</span>
                </div>
                <div className="w-full bg-ink rounded-full h-2 mb-2 overflow-hidden border border-line">
                  <div className="bg-info h-2 rounded-full transition-all duration-300 ease-out" style={{ width: `${activeScan.progress || 0}%` }}></div>
                </div>
                <p className="text-xs text-secondary font-mono truncate">{activeScan.currentCheck || 'Initializing...'}</p>
              </div>
            )}
            
            <AnimatePresence mode="wait">
              {activeScan ? (
                activeScan.findings?.length > 0 ? (
                  <motion.div 
                    key={activeScan._id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4 flex-1"
                  >
                    {activeScan.findings.map((finding, index) => (
                      <article key={index} className="rounded-lg border border-line bg-panel p-4 shadow-sm hover:border-line/80 transition-colors">
                        <div className="mb-3 flex items-start justify-between gap-3">
                          <h3 className="font-bold text-primary leading-tight">{finding.title}</h3>
                          <div className="shrink-0">
                            <SeverityBadge severity={finding.severity} />
                          </div>
                        </div>
                        <p className="text-sm text-secondary leading-relaxed mb-4">{finding.description}</p>
                        
                        <div className="grid gap-3 sm:grid-cols-2 mb-4">
                          <div className="bg-ink rounded-md p-3 border border-line/50">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-secondary mb-1">Impact</p>
                            <p className="text-xs text-primary">{finding.impact || finding.risk}</p>
                          </div>
                          <div className="bg-ink rounded-md p-3 border border-line/50">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-secondary mb-1">Recommendation</p>
                            <p className="text-xs text-primary">{finding.recommendation}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between pt-3 border-t border-line/50">
                          <div className="flex gap-2">
                            {finding.reference?.map((ref, idx) => (
                              <a 
                                key={idx}
                                className="text-[10px] font-medium text-info hover:text-blue-400 transition-colors flex items-center gap-1 bg-info/10 px-2 py-0.5 rounded" 
                                href={ref} 
                                target="_blank" 
                                rel="noreferrer"
                              >
                                Ref {idx + 1} ↗
                              </a>
                            ))}
                          </div>
                          <div className="flex gap-2">
                            {finding.cwe && (
                              <span className="text-[10px] font-mono font-bold text-secondary bg-surface px-2 py-1 rounded border border-line">
                                {finding.cwe}
                              </span>
                            )}
                            {finding.owasp && (
                              <span className="text-[10px] font-mono font-bold text-secondary bg-surface px-2 py-1 rounded border border-line">
                                {finding.owasp}
                              </span>
                            )}
                            {finding.cvss && (
                              <span className="text-[10px] font-mono font-bold text-secondary bg-surface px-2 py-1 rounded border border-line">
                                CVSS: {finding.cvss}
                              </span>
                            )}
                          </div>
                        </div>
                      </article>
                    ))}
                  </motion.div>
                ) : (
                  !isRunning && (
                    <div className="flex flex-col items-center justify-center flex-1 text-success">
                      <ShieldAlert size={48} className="mb-4 opacity-50" />
                      <p className="text-sm font-medium">No vulnerabilities found</p>
                      <p className="text-xs text-slate-500 mt-2 text-center">This target appears to be secure against the checks performed.</p>
                    </div>
                  )
                )
              ) : (
                <div className="flex flex-col items-center justify-center flex-1 text-secondary">
                  <ShieldAlert size={48} className="mb-4 opacity-20" />
                  <p className="text-sm font-medium text-slate-400">Select a scan to inspect findings</p>
                  <p className="text-xs text-slate-500 mt-2 text-center max-w-sm">Detailed vulnerability reports, CVSS scores, and mitigation recommendations will appear here.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </Card>
      </div>
    </motion.div>
  );
}
