import { useState } from 'react';
import { Send, Copy, FileJson, FileCode, Database } from 'lucide-react';
import { Button } from '../Button.jsx';
import { Card } from '../Card.jsx';
import { JsonBlock } from '../JsonBlock.jsx';

export function RequestEditor({ request, onChange, onSend, loading, onCopy, onApplyTemplate }) {
  const [reqTab, setReqTab] = useState('headers');

  return (
    <Card title="Request Builder" className="flex flex-col h-full" noPadding action={
      <div className="flex gap-2 items-center">
        <div className="flex bg-surface rounded-md border border-line p-1 mr-2">
          <button onClick={() => onApplyTemplate('json')} className="p-1 text-secondary hover:text-accent transition-colors" title="JSON Template"><FileJson size={14} /></button>
          <button onClick={() => onApplyTemplate('xml')} className="p-1 text-secondary hover:text-accent transition-colors" title="XML Template"><FileCode size={14} /></button>
          <button onClick={() => onApplyTemplate('graphql')} className="p-1 text-secondary hover:text-accent transition-colors" title="GraphQL Template"><Database size={14} /></button>
        </div>
        <button onClick={onCopy} className="text-secondary hover:text-primary transition-colors p-1" title="Copy Request JSON"><Copy size={14} /></button>
      </div>
    }>
      <div className="p-4 border-b border-line bg-panel/30 shrink-0">
        <div className="flex gap-2">
          <select 
            className="field w-28 font-bold text-xs" 
            value={request.method} 
            onChange={(e) => onChange({ ...request, method: e.target.value })}
          >
            {['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'].map((method) => (
              <option key={method} value={method}>{method}</option>
            ))}
          </select>
          <input 
            className="field flex-1 text-sm font-mono" 
            value={request.url} 
            onChange={(e) => onChange({ ...request, url: e.target.value })} 
            placeholder="https://target.com/api"
            onKeyDown={(e) => e.key === 'Enter' && onSend()}
          />
          <Button disabled={loading} onClick={onSend} className="w-24 shrink-0 shadow-glow">
            <Send size={16} className={loading ? 'animate-pulse' : ''} /> {loading ? '...' : 'Send'}
          </Button>
        </div>
      </div>
      
      <div className="flex flex-col flex-1 min-h-0 bg-ink/50">
        <div className="flex border-b border-line px-2 pt-2 bg-panel">
          {['headers', 'body'].map((tab) => (
            <button
              key={tab}
              onClick={() => setReqTab(tab)}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors ${reqTab === tab ? 'border-accent text-accent' : 'border-transparent text-secondary hover:text-primary'}`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="flex-1 p-2 flex flex-col min-h-0">
          {reqTab === 'headers' && (
            <JsonBlock value={request.headers} onChange={(value) => onChange({ ...request, headers: value })} height="100%" />
          )}
          {reqTab === 'body' && (
            <JsonBlock value={request.body} language="text" onChange={(value) => onChange({ ...request, body: value || '' })} height="100%" />
          )}
        </div>
      </div>
    </Card>
  );
}
