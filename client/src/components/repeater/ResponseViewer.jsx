import { useState } from 'react';
import { Activity, Clock, Database, Copy, CheckCircle2, Send } from 'lucide-react';
import { Card } from '../Card.jsx';
import { JsonBlock } from '../JsonBlock.jsx';
import { bytes } from '../../utils/format.js';

const StatusBadge = ({ code }) => {
  let color = 'bg-slate-500/10 text-slate-300 border-slate-500/20';
  if (code >= 200 && code < 300) color = 'bg-success/10 text-success border-success/20';
  else if (code >= 300 && code < 400) color = 'bg-info/10 text-info border-info/20';
  else if (code >= 400 && code < 500) color = 'bg-warning/10 text-warning border-warning/20';
  else if (code >= 500) color = 'bg-accent/10 text-accent border-accent/20';
  
  return (
    <span className={`px-2 py-0.5 rounded border text-[11px] font-bold ${color}`}>
      {code}
    </span>
  );
};

export function ResponseViewer({ response, onCopy }) {
  const [resTab, setResTab] = useState('body');

  if (!response) {
    return (
      <Card title="Response" className="flex flex-col h-full" noPadding>
        <div className="flex-1 flex flex-col items-center justify-center text-secondary">
          <Send size={48} className="mb-4 opacity-20" />
          <p className="text-sm font-medium text-slate-400">Ready to send request</p>
          <p className="text-xs text-slate-500 mt-2 text-center max-w-sm">Configure your request on the left and click Send to see the response.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card title="Response" className="flex flex-col h-full" noPadding action={
      <button onClick={onCopy} className="text-secondary hover:text-primary transition-colors p-1" title="Copy Response JSON"><Copy size={14} /></button>
    }>
      <div className="flex flex-col flex-1 min-h-0">
        <div className="flex items-center justify-between p-3 border-b border-line bg-panel/30 shrink-0">
          <div className="flex items-center gap-6 text-xs text-secondary">
            <div className="flex items-center gap-2"><Activity size={14} className="text-primary" /> <StatusBadge code={response.statusCode} /></div>
            <div className="flex items-center gap-1.5"><Clock size={14} className="text-primary" /> <span className="font-mono text-primary">{response.responseTimeMs} ms</span></div>
            <div className="flex items-center gap-1.5"><Database size={14} className="text-primary" /> <span className="font-mono text-primary">{bytes(response.sizeBytes)}</span></div>
          </div>
        </div>
        
        <div className="flex flex-col flex-1 min-h-0 bg-ink/50">
          <div className="flex border-b border-line px-2 pt-2 bg-panel">
            {['body', 'headers', 'cookies'].map((tab) => (
              <button
                key={tab}
                onClick={() => setResTab(tab)}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors ${resTab === tab ? 'border-accent text-accent' : 'border-transparent text-secondary hover:text-primary'}`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex-1 p-2 flex flex-col min-h-0">
            {resTab === 'headers' && (
              <JsonBlock value={response.headers} readOnly height="100%" />
            )}
            {resTab === 'body' && (
              <JsonBlock value={response.body || ''} language="html" readOnly height="100%" />
            )}
            {resTab === 'cookies' && (
              <div className="h-full space-y-2 p-2">
                {response.headers['set-cookie'] ? (
                  (Array.isArray(response.headers['set-cookie']) ? response.headers['set-cookie'] : [response.headers['set-cookie']]).map((cookie, i) => (
                    <div key={i} className="p-3 bg-panel rounded border border-line flex items-center justify-between font-mono text-xs text-primary break-all">
                      {cookie}
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-secondary">
                    <CheckCircle2 size={32} className="mb-2 opacity-20" />
                    <p className="text-sm font-medium">No Cookies Received</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
