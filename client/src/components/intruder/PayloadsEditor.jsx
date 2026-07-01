import { Trash2, Upload, Database, Settings } from 'lucide-react';
import { Card } from '../Card.jsx';
import { Button } from '../Button.jsx';

export function PayloadsEditor({ wordlist, onChange, mode, onModeChange, disabled }) {
  const lineCount = wordlist ? wordlist.split('\n').length : 0;
  
  return (
    <div className="flex flex-col gap-4 h-full xl:flex-row">
      <div className="xl:w-1/3 flex flex-col gap-4 min-h-0">
        <Card title="Payload Sets" noPadding className="flex-1 min-h-0">
          <div className="p-4 border-b border-line bg-panel/30">
            <label className="text-xs font-semibold text-secondary block mb-1.5 uppercase tracking-wider">Attack Type</label>
            <select 
              className="field h-9 text-sm font-semibold w-full bg-surface border-line text-primary focus:ring-1 focus:ring-accent/50 focus:border-accent" 
              value={mode} 
              onChange={(e) => onModeChange(e.target.value)}
              disabled={disabled}
            >
              <option value="sniper">Sniper (Single Payload Set)</option>
              <option value="battering_ram">Battering Ram (Same Payload everywhere)</option>
              <option value="pitchfork">Pitchfork (Parallel Sets)</option>
              <option value="cluster-bomb">Cluster Bomb (Multiple Sets)</option>
            </select>
            <p className="text-[10px] text-secondary mt-2 leading-relaxed">
              {mode === 'sniper' && 'Uses a single payload set. It inserts payloads into each position, one position at a time.'}
              {mode === 'cluster-bomb' && 'Uses multiple payload sets. It iterates through all combinations of payloads.'}
              {mode === 'battering_ram' && 'Uses a single payload set and places the same payload into all positions simultaneously.'}
              {mode === 'pitchfork' && 'Uses multiple payload sets and iterates through them simultaneously.'}
            </p>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            <button className="w-full text-left px-3 py-2 text-sm font-semibold rounded bg-accent/10 text-accent border border-accent/20 flex items-center justify-between">
              <span>Payload Set 1</span>
              <span className="text-[10px] bg-accent/20 px-1.5 rounded">{lineCount} items</span>
            </button>
            {['cluster-bomb', 'pitchfork'].includes(mode) && (
              <button className="w-full text-left px-3 py-2 text-sm font-medium rounded text-secondary hover:bg-surface border border-transparent transition-colors">
                Payload Set 2
              </button>
            )}
          </div>
        </Card>
      </div>
      
      <div className="xl:w-2/3 flex flex-col min-h-0">
        <Card title="Payload Options (Set 1)" className="flex flex-col h-full" noPadding action={
          <div className="flex gap-2">
             <button className="px-2 py-1 bg-surface text-secondary border border-line rounded hover:text-accent transition-colors flex items-center gap-1 text-xs" onClick={() => onChange('')} disabled={disabled}>
               <Trash2 size={12} /> Clear
             </button>
          </div>
        }>
           <div className="flex-1 flex flex-col p-4 bg-ink/30 min-h-0 gap-3">
             <div className="flex items-center gap-3">
               <Button variant="secondary" className="text-xs h-8" disabled={disabled}><Upload size={14} /> Load</Button>
               <Button variant="secondary" className="text-xs h-8" disabled={disabled}><Database size={14} /> Library</Button>
               <Button variant="secondary" className="text-xs h-8 ml-auto" disabled={disabled}><Settings size={14} /> Processing</Button>
             </div>
             
             <textarea 
               className="flex-1 resize-none field font-mono text-sm leading-relaxed p-3 bg-surface/50 border-line" 
               value={wordlist} 
               onChange={(e) => onChange(e.target.value)} 
               disabled={disabled}
               placeholder="Paste payload list here (one per line)..."
             />
             
             <div className="text-xs text-secondary flex justify-between">
               <span>Item Count: <span className="text-primary font-mono">{lineCount}</span></span>
               <span>Estimated requests: <span className="text-accent font-mono">{lineCount}</span></span>
             </div>
           </div>
        </Card>
      </div>
    </div>
  );
}
