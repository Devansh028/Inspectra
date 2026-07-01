import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Terminal, Download, Play, Pause, Search, Trash2, Filter, AlertCircle, Info, ShieldCheck, Radar } from 'lucide-react';
import { useSocketEvents } from '../context/SocketContext.jsx';
import { Button } from '../components/Button.jsx';
import { api } from '../services/api.js';

export function Logger() {
  const [logs, setLogs] = useState([]);
  const [isPaused, setIsPaused] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const endRef = useRef(null);
  const socket = useSocketEvents();

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    if (!isPaused && socket?.events?.length > 0) {
      const latest = socket.events[0];
      if (latest.event === 'activity') {
        setLogs(prev => [...prev, latest.data]);
        scrollToBottom();
      }
    }
  }, [socket.events, isPaused]);

  const fetchLogs = async () => {
    try {
      const { data } = await api.get('/activity?limit=200');
      setLogs(data.logs.reverse());
      setTimeout(scrollToBottom, 100);
    } catch (e) {
      console.error(e);
    }
  };

  const scrollToBottom = () => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredLogs = logs.filter(l => {
    if (filter !== 'all' && l.action !== filter) return false;
    if (search && !JSON.stringify(l).toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const getLogStyle = (action) => {
    if (action.includes('ERROR') || action.includes('FAIL')) return 'text-accent';
    if (action.includes('WARN')) return 'text-warning';
    if (action.includes('SUCCESS') || action.includes('START')) return 'text-success';
    return 'text-info';
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col space-y-4">
      <div className="flex items-center justify-between shrink-0">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">System Audit</p>
          <h1 className="text-2xl font-bold text-primary">Event Logger</h1>
        </div>
        
        <div className="flex items-center gap-2 bg-surface p-2 rounded-lg border border-line">
          <div className="flex items-center px-3 bg-panel border border-line rounded-md mr-2">
            <Search size={14} className="text-secondary mr-2" />
            <input 
              className="bg-transparent border-none outline-none text-xs text-primary w-48 py-1.5"
              placeholder="Filter logs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <button onClick={() => setIsPaused(!isPaused)} className={`p-2 rounded transition-colors ${isPaused ? 'bg-warning/20 text-warning' : 'hover:bg-surface text-secondary hover:text-primary'}`} title={isPaused ? "Resume Logging" : "Pause Logging"}>
            {isPaused ? <Play size={16} /> : <Pause size={16} />}
          </button>
          
          <button onClick={() => setLogs([])} className="p-2 rounded hover:bg-surface text-secondary hover:text-accent transition-colors" title="Clear Console">
            <Trash2 size={16} />
          </button>

          <Button className="bg-panel border border-line text-primary hover:bg-surface text-xs h-8">
            <Download size={14} /> Export
          </Button>
        </div>
      </div>

      <div className="flex-1 bg-ink border border-line rounded-lg overflow-hidden flex flex-col font-mono text-xs shadow-2xl relative">
        <div className="bg-panel/80 backdrop-blur px-4 py-2 flex items-center justify-between border-b border-line shrink-0">
          <div className="flex items-center gap-2 text-secondary">
            <Terminal size={14} />
            <span>syslog // tty1</span>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer hover:text-primary text-secondary">
              <input type="radio" name="filter" checked={filter === 'all'} onChange={() => setFilter('all')} />
              <span>ALL</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer hover:text-primary text-secondary">
              <input type="radio" name="filter" checked={filter === 'PROJECT_CREATED'} onChange={() => setFilter('PROJECT_CREATED')} />
              <span>PROJECTS</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer hover:text-primary text-secondary">
              <input type="radio" name="filter" checked={filter === 'SCAN_STARTED'} onChange={() => setFilter('SCAN_STARTED')} />
              <span>SCANS</span>
            </label>
          </div>
        </div>
        
        <div className="flex-1 overflow-auto p-4 space-y-1 custom-scrollbar">
          {filteredLogs.length === 0 ? (
            <div className="text-secondary/50 text-center mt-20">Waiting for system events...</div>
          ) : (
            filteredLogs.map((log, i) => (
              <div key={log._id || i} className="flex hover:bg-surface/30 px-2 -mx-2 rounded transition-colors">
                <span className="text-secondary w-20 shrink-0">{new Date(log.createdAt).toLocaleTimeString([], { hour12: false })}</span>
                <span className={`w-36 shrink-0 font-bold ${getLogStyle(log.action)}`}>[{log.action}]</span>
                <span className="text-primary flex-1 break-all">
                  {log.user?.name ? `${log.user.name}: ` : ''}
                  {JSON.stringify(log.metadata || {})}
                </span>
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>
      </div>
    </motion.div>
  );
}
