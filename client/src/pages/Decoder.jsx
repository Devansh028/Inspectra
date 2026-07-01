import { Copy, Wand2, RefreshCcw, ClipboardPaste, History, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { JsonBlock } from '../components/JsonBlock.jsx';
import { api, errorMessage } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { motion, AnimatePresence } from 'framer-motion';

const actions = ['base64-encode', 'base64-decode', 'url-encode', 'url-decode', 'hex-encode', 'hex-decode', 'html-encode', 'html-decode', 'unicode-encode', 'unicode-decode'];

export function Decoder() {
  const [action, setAction] = useState(actions[0]);
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [jwt, setJwt] = useState('');
  const [decoded, setDecoded] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // New State for History
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  
  const toast = useToast();

  const run = async () => {
    if (!input) return toast.notify('Input is empty', 'warning');
    setLoading(true);
    try {
      const { data } = await api.post('/tools/decoder/transform', { action, input });
      setOutput(data.output);
      // Save to history
      setHistory(prev => [{ id: Date.now(), action, input, output: data.output }, ...prev].slice(0, 10));
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  const decode = async () => {
    if (!jwt) return toast.notify('JWT token is empty', 'warning');
    try {
      const { data } = await api.post('/tools/decoder/jwt', { token: jwt });
      setDecoded(data.decoded);
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    }
  };

  const copyToClipboard = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast.notify('Copied to clipboard', 'success');
  };

  const pasteFromClipboard = async (setter) => {
    try {
      const text = await navigator.clipboard.readText();
      setter(text);
      toast.notify('Pasted from clipboard', 'success');
    } catch (err) {
      toast.notify('Failed to read clipboard', 'error');
    }
  };
  
  const loadHistoryItem = (item) => {
    setAction(item.action);
    setInput(item.input);
    setOutput(item.output);
    setShowHistory(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 h-full flex flex-col">
      <div className="flex-shrink-0 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">Data Transformation</p>
          <h1 className="text-2xl font-bold text-primary">Decoder Tools</h1>
        </div>
        <Button variant="secondary" onClick={() => setShowHistory(!showHistory)} className="relative">
          <History size={16} /> History
          {history.length > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-accent text-[9px] font-bold text-white rounded-full flex items-center justify-center">
              {history.length}
            </span>
          )}
        </Button>
      </div>

      <div className="flex-1 flex gap-4 min-h-0 relative">
        <div className="flex-1 grid gap-4 xl:grid-cols-2 min-h-0">
          <Card 
            title="String Encoder / Decoder" 
            action={
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => { setInput(''); setOutput(''); }} title="Clear">
                  <RefreshCcw size={16} />
                </Button>
                <Button size="sm" onClick={run} disabled={loading} className="shadow-glow">
                  <Wand2 size={16} className={loading ? 'animate-spin' : ''} /> Run
                </Button>
              </div>
            }
            className="flex flex-col h-full"
          >
            <div className="flex flex-col h-full">
              <select 
                className="field mb-4 font-semibold text-sm h-10 bg-panel border-line text-primary focus:ring-1 focus:ring-accent/50 focus:border-accent w-full lg:w-1/2" 
                value={action} 
                onChange={(e) => setAction(e.target.value)}
              >
                {actions.map((item) => <option key={item} value={item}>{item.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</option>)}
              </select>
              
              <div className="flex-1 grid grid-rows-2 gap-4">
                <div className="flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <span className="label !mb-0">Input</span>
                    <div className="flex items-center gap-1">
                      <button className="text-secondary hover:text-primary transition-colors p-1" onClick={() => pasteFromClipboard(setInput)} title="Paste Input"><ClipboardPaste size={14} /></button>
                      <button className="text-secondary hover:text-primary transition-colors p-1" onClick={() => copyToClipboard(input)} title="Copy Input"><Copy size={14} /></button>
                    </div>
                  </div>
                  <textarea 
                    className="field flex-1 resize-none font-mono text-sm leading-relaxed p-4" 
                    value={input} 
                    onChange={(e) => setInput(e.target.value)} 
                    placeholder="Enter text here..." 
                  />
                </div>
                
                <div className="flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <span className="label !mb-0">Output</span>
                    <button className="text-secondary hover:text-primary transition-colors p-1" onClick={() => copyToClipboard(output)} title="Copy Output"><Copy size={14} /></button>
                  </div>
                  <textarea 
                    className="field flex-1 resize-none font-mono text-sm leading-relaxed p-4 bg-ink/50 text-accent focus:border-line focus:ring-0" 
                    value={output} 
                    readOnly
                    placeholder="Result will appear here..." 
                  />
                </div>
              </div>
            </div>
          </Card>

          <Card 
            title="JWT Inspector" 
            action={
              <Button size="sm" variant="secondary" onClick={decode}>
                Decode Token
              </Button>
            }
            className="flex flex-col h-full"
          >
             <div className="flex flex-col h-full">
                <div className="flex items-center justify-between mb-2">
                  <span className="label !mb-0">JSON Web Token</span>
                  <div className="flex items-center gap-1">
                    <button className="text-secondary hover:text-primary transition-colors p-1" onClick={() => pasteFromClipboard(setJwt)} title="Paste Token"><ClipboardPaste size={14} /></button>
                  </div>
                </div>
                <textarea 
                  className="field h-32 resize-none font-mono text-sm leading-relaxed p-4 mb-4 break-all" 
                  value={jwt} 
                  onChange={(e) => setJwt(e.target.value)} 
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." 
                />
                
                <div className="flex items-center justify-between mb-2">
                  <span className="label !mb-0">Decoded Payload</span>
                </div>
                <div className="flex-1 border border-line rounded-md overflow-hidden bg-ink/50 flex flex-col min-h-0">
                  <JsonBlock 
                    value={decoded || { header: {}, payload: {}, signature: '' }} 
                    readOnly 
                    height="100%" 
                  />
                </div>
             </div>
          </Card>
        </div>

        {/* History Drawer */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ opacity: 0, x: 50, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 320 }}
              exit={{ opacity: 0, x: 50, width: 0 }}
              className="h-full border border-line rounded-xl bg-panel shadow-2xl flex flex-col overflow-hidden shrink-0"
            >
              <div className="p-4 border-b border-line flex items-center justify-between bg-surface">
                <h3 className="font-bold text-primary flex items-center gap-2"><History size={16} /> Recent History</h3>
                <button onClick={() => setShowHistory(false)} className="text-secondary hover:text-primary"><ChevronRight size={18} /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
                {history.length === 0 ? (
                  <div className="text-center text-secondary text-sm p-4 mt-8">No history yet.</div>
                ) : (
                  history.map(item => (
                    <button
                      key={item.id}
                      onClick={() => loadHistoryItem(item)}
                      className="w-full text-left p-3 rounded bg-ink/50 hover:bg-surface border border-line/50 hover:border-accent/50 transition-colors group"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-accent">{item.action}</span>
                      </div>
                      <p className="text-xs text-secondary font-mono truncate max-w-[260px]">{item.input}</p>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
