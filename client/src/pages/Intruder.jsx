import { Crosshair, Play, Database, Hash, Pause, Square, PlayCircle, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '../components/Button.jsx';
import { api, errorMessage } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { useSocketEvents } from '../context/SocketContext.jsx';
import { motion } from 'framer-motion';
import { PositionsEditor } from '../components/intruder/PositionsEditor.jsx';
import { PayloadsEditor } from '../components/intruder/PayloadsEditor.jsx';
import { ResultsViewer } from '../components/intruder/ResultsViewer.jsx';

export function Intruder() {
  const [tab, setTab] = useState('positions');
  const [mode, setMode] = useState('sequential');
  const [request, setRequest] = useState({
    method: 'GET',
    url: 'http://testphp.vulnweb.com/listproducts.php?cat=1',
    rawText: `Host: testphp.vulnweb.com
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36
Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8
Accept-Language: en-US,en;q=0.9
Accept-Encoding: gzip, deflate, br
Connection: keep-alive
Upgrade-Insecure-Requests: 1

cat=§1§`
  });
  const [wordlist, setWordlist] = useState('admin\ntest\ninspectra');
  const [results, setResults] = useState([]);
  
  const [attackId, setAttackId] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, running, paused, completed, stopped
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  
  const toast = useToast();
  const { events } = useSocketEvents();

  useEffect(() => {
    if (!attackId) return;
    
    // Process new socket events
    const newProgressEvents = events.filter(e => e.event === 'intruder:progress' && e.payload.attackId === attackId);
    if (newProgressEvents.length > 0) {
      // Get the latest progress state
      const latest = newProgressEvents[0].payload;
      setProgress({ current: latest.current, total: latest.total });
      
      // Merge new results efficiently
      setResults(prev => {
        const merged = [...prev];
        newProgressEvents.forEach(e => {
          if (!merged.find(r => r.id === e.payload.result.id)) {
            merged.push(e.payload.result);
          }
        });
        return merged.sort((a, b) => b.id - a.id); // sort descending to show newest first
      });
    }

    const newStatusEvents = events.filter(e => e.event === 'intruder:status' && e.payload.attackId === attackId);
    if (newStatusEvents.length > 0) {
      const latestStatus = newStatusEvents[0].payload.status;
      if (latestStatus !== status) {
        setStatus(latestStatus);
        if (latestStatus === 'completed') toast.notify('Attack completed successfully', 'success');
        if (latestStatus === 'stopped') toast.notify('Attack stopped by user', 'info');
      }
    }
  }, [events, attackId, status, toast]);

  const parseRawToRequestObj = () => {
    const lines = request.rawText.split('\n');
    const headers = {};
    let body = '';
    let isBody = false;
    for (const line of lines) {
      if (isBody) {
        body += line + '\n';
      } else if (line.trim() === '') {
        isBody = true;
      } else {
        const idx = line.indexOf(':');
        if (idx > -1) {
          headers[line.substring(0, idx).trim()] = line.substring(idx + 1).trim();
        } else {
          isBody = true;
          body += line + '\n';
        }
      }
    }
    return {
      method: request.method,
      url: request.url,
      headers,
      body: body.trim()
    };
  };

  const run = async () => {
    try {
      setResults([]);
      setProgress({ current: 0, total: 0 });
      setStatus('running');
      setTab('results'); // Switch to results tab automatically
      const reqObj = parseRawToRequestObj();
      const { data } = await api.post('/tools/intruder/start', { request: reqObj, wordlist, mode });
      setAttackId(data.attackId);
      toast.notify('Attack initiated', 'success');
    } catch (error) {
      setStatus('idle');
      toast.notify(errorMessage(error), 'error');
    }
  };

  const control = async (action) => {
    if (!attackId) return;
    try {
      // optimistic UI update
      if (action === 'pause') setStatus('paused');
      if (action === 'running') setStatus('running');
      if (action === 'stop') setStatus('stopped');
      await api.post('/tools/intruder/control', { attackId, action });
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 h-full flex flex-col">
      <div className="flex-shrink-0 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">Payload Testing</p>
          <h1 className="text-2xl font-bold text-primary">HTTP Intruder</h1>
        </div>
        
        {/* Controls */}
        <div className="flex items-center gap-3 bg-surface p-2 rounded-lg border border-line">
          {status === 'idle' || status === 'completed' || status === 'stopped' ? (
            <Button onClick={run} className="shadow-glow">
              <Crosshair size={16} /> Start Attack
            </Button>
          ) : (
            <>
              {status === 'running' ? (
                <button onClick={() => control('pause')} className="flex items-center gap-2 px-3 py-1.5 rounded bg-warning/20 text-warning hover:bg-warning/30 transition-colors text-sm font-semibold border border-warning/30">
                  <Pause size={16} /> Pause
                </button>
              ) : (
                <button onClick={() => control('running')} className="flex items-center gap-2 px-3 py-1.5 rounded bg-success/20 text-success hover:bg-success/30 transition-colors text-sm font-semibold border border-success/30">
                  <PlayCircle size={16} /> Resume
                </button>
              )}
              <button onClick={() => control('stop')} className="flex items-center gap-2 px-3 py-1.5 rounded bg-accent/20 text-accent hover:bg-accent/30 transition-colors text-sm font-semibold border border-accent/30">
                <Square size={16} /> Stop
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex border-b border-line">
        {['positions', 'payloads', 'results'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-6 py-2.5 text-sm font-bold uppercase tracking-wider border-b-2 transition-all ${tab === t ? 'border-accent text-accent' : 'border-transparent text-secondary hover:text-primary'}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 relative">
        {tab === 'positions' && (
          <PositionsEditor request={request} onChange={setRequest} />
        )}
        {tab === 'payloads' && (
          <PayloadsEditor wordlist={wordlist} onChange={setWordlist} mode={mode} onModeChange={setMode} disabled={status === 'running' || status === 'paused'} />
        )}
        {tab === 'results' && (
          <ResultsViewer results={results} status={status} progress={progress} />
        )}
      </div>
    </motion.div>
  );
}
