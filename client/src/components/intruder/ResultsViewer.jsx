import { Hash, Play, Loader2, Pause } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../Card.jsx';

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

export function ResultsViewer({ results, status, progress }) {
  return (
    <Card title="Attack Results" className="flex flex-col h-full" noPadding>
      {(status === 'running' || status === 'paused') && (
         <div className="bg-panel border-b border-line p-3 shrink-0 flex items-center gap-4">
           <div className="flex-1">
             <div className="flex justify-between text-xs font-semibold mb-1.5">
               <span className="text-info flex items-center gap-1.5">
                 {status === 'running' ? <Loader2 size={12} className="animate-spin" /> : <Pause size={12} />}
                 {status === 'running' ? 'Attacking...' : 'Paused'}
               </span>
               <span className="text-secondary font-mono">{progress.current} / {progress.total}</span>
             </div>
             <div className="w-full bg-ink rounded-full h-1.5 overflow-hidden border border-line">
               <div 
                 className={`h-1.5 rounded-full transition-all duration-300 ease-out ${status === 'running' ? 'bg-info' : 'bg-warning'}`}
                 style={{ width: `${progress.total ? (progress.current / progress.total) * 100 : 0}%` }}
               ></div>
             </div>
           </div>
         </div>
      )}

      <div className="flex-1 overflow-auto custom-scrollbar relative">
        <table className="w-full text-left text-sm border-collapse">
          <thead className="text-[10px] uppercase font-bold text-secondary bg-panel/80 backdrop-blur sticky top-0 z-10 border-b border-line">
            <tr>
              <th className="px-4 py-3"><Hash size={14} /></th>
              <th className="px-4 py-3">Payload</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Length</th>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Diff</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/50">
            <AnimatePresence>
              {results.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    <div className="flex flex-col items-center justify-center h-48 text-secondary">
                      <Play size={32} className="mb-2 opacity-20" />
                      <p className="text-sm font-medium text-slate-400">Ready to attack</p>
                      <p className="text-xs mt-1">Results will populate here as payloads are tested.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                results.map((row, i) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={row.id || i} 
                    className="group hover:bg-surface/50 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 text-xs text-secondary font-mono">{row.id || (results.length - i)}</td>
                    <td className="px-4 py-3 text-sm font-mono text-accent font-medium truncate max-w-[200px] group-hover:text-red-400 transition-colors" title={Array.isArray(row.payloads) ? row.payloads.join(', ') : row.payloads}>
                      {Array.isArray(row.payloads) ? row.payloads.join(', ') : row.payloads}
                    </td>
                    <td className="px-4 py-3"><StatusBadge code={row.statusCode} /></td>
                    <td className="px-4 py-3 text-xs text-primary font-mono">{row.sizeBytes || row.responseLength}</td>
                    <td className="px-4 py-3 text-xs text-primary font-mono">{row.responseTimeMs || row.responseTime}ms</td>
                    <td className={`px-4 py-3 text-xs font-mono font-medium ${row.difference ? 'text-warning' : 'text-secondary'}`}>
                      {row.difference ? `+${row.difference}` : '0'}
                    </td>
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </Card>
  );
}
