import { Download, FilePlus2, FileJson, FileText, FileBarChart, FileSpreadsheet } from 'lucide-react';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { api, errorMessage } from '../services/api.js';
import { useApiQuery } from '../hooks/useApiQuery.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate } from '../utils/format.js';
import { motion, AnimatePresence } from 'framer-motion';

const FormatIcon = ({ format }) => {
  if (format === 'json') return <FileJson size={24} className="text-warning" />;
  if (format === 'html') return <FileText size={24} className="text-info" />;
  if (format === 'pdf') return <FileBarChart size={24} className="text-accent" />;
  if (format === 'csv') return <FileSpreadsheet size={24} className="text-success" />;
  return <FileText size={24} className="text-secondary" />;
};

export function Reports() {
  const [scanId, setScanId] = useState('');
  const [format, setFormat] = useState('json');
  const toast = useToast();
  const client = useQueryClient();
  
  const scans = useApiQuery('scans-for-reports', '/tools/scanner');
  const reports = useApiQuery('reports', '/tools/reports');
  
  const create = useMutation({
    mutationFn: () => api.post('/tools/reports', { scanId, format }),
    onSuccess: () => { 
      client.invalidateQueries({ queryKey: ['reports'] }); 
      toast.notify('Report generated successfully', 'success'); 
    },
    onError: (error) => toast.notify(errorMessage(error), 'error')
  });

  const downloadReport = async (report) => {
    try {
      const { data } = await api.get(`/tools/reports/${report._id}/download`, { responseType: 'blob' });
      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `inspectra-${report.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${report.format}`;
      link.click();
      URL.revokeObjectURL(url);
      toast.notify('Download started', 'success');
    } catch (e) {
      toast.notify('Failed to download report', 'error');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">Deliverables</p>
        <h1 className="text-2xl font-bold text-primary">Security Reports</h1>
      </div>

      <Card 
        title="Generate New Report" 
        action={
          <Button disabled={!scanId || create.isPending} onClick={() => create.mutate()} className="shadow-glow">
            <FilePlus2 size={16} className={create.isPending ? 'animate-bounce' : ''} />
            {create.isPending ? 'Generating...' : 'Generate'}
          </Button>
        }
      >
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="label">Source Scan</label>
            <select 
              className="field w-full h-10" 
              value={scanId} 
              onChange={(e) => setScanId(e.target.value)}
            >
              <option value="">Select a completed scan...</option>
              {scans.data?.scans.map((scan) => (
                <option key={scan._id} value={scan._id}>
                  {scan.targetUrl} ({formatDate(scan.createdAt)})
                </option>
              ))}
            </select>
          </div>
          <div className="w-full md:w-48">
            <label className="label">Export Format</label>
            <select 
              className="field w-full h-10" 
              value={format} 
              onChange={(e) => setFormat(e.target.value)}
            >
              <option value="json">JSON Data</option>
              <option value="html">Interactive HTML</option>
              <option value="pdf">PDF Document</option>
              <option value="csv">CSV Spreadsheet</option>
            </select>
          </div>
        </div>
      </Card>

      <Card title="Report Library">
        {reports.isLoading ? (
           <div className="flex justify-center p-8"><span className="animate-pulse text-secondary">Loading reports...</span></div>
        ) : reports.data?.reports.length === 0 ? (
           <div className="flex flex-col items-center justify-center p-8 text-secondary">
             <FilePlus2 size={48} className="mb-4 opacity-20" />
             <p className="text-sm">No reports generated yet.</p>
           </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence>
              {reports.data.reports.map((report) => (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={report._id} 
                  className="group rounded-xl border border-line bg-panel p-5 hover:border-accent/50 hover:bg-surface/50 transition-all flex flex-col justify-between shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div className="p-2 rounded-lg bg-surface border border-line group-hover:border-accent/30 transition-colors">
                        <FormatIcon format={report.format} />
                      </div>
                      <span className="px-2 py-1 rounded-full bg-ink border border-line text-[10px] font-bold uppercase tracking-wider text-secondary">
                        {report.format}
                      </span>
                    </div>
                    <h3 className="font-bold text-primary mb-1 line-clamp-1" title={report.title}>{report.title}</h3>
                    <p className="text-xs text-secondary mb-4">{formatDate(report.createdAt)}</p>
                  </div>
                  
                  <Button 
                    variant="secondary" 
                    className="w-full justify-center group-hover:bg-accent group-hover:text-white group-hover:border-accent transition-colors"
                    onClick={() => downloadReport(report)}
                  >
                    <Download size={16} /> Download
                  </Button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
