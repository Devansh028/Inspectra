import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShieldCheck, Target, Radar, Repeat, SlidersHorizontal, FileText, Settings, User, Command, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const COMMANDS = [
  { id: 'dashboard', title: 'Open Dashboard', icon: ShieldCheck, path: '/' },
  { id: 'projects', title: 'Open Projects', icon: Target, path: '/projects' },
  { id: 'proxy', title: 'Open HTTP Proxy', icon: Radar, path: '/proxy' },
  { id: 'repeater', title: 'Open HTTP Repeater', icon: Repeat, path: '/repeater' },
  { id: 'decoder', title: 'Open Decoder', icon: SlidersHorizontal, path: '/decoder' },
  { id: 'scanner', title: 'Open Vulnerability Scanner', icon: ShieldCheck, path: '/scanner' },
  { id: 'reports', title: 'Open Reports', icon: FileText, path: '/reports' },
  { id: 'settings', title: 'Open Settings', icon: Settings, path: '/settings' },
  { id: 'profile', title: 'Open Profile', icon: User, path: '/profile' },
  { id: 'theme_light', title: 'Toggle Light Theme', icon: Command, action: 'theme:light' },
  { id: 'theme_dark', title: 'Toggle Dark Theme', icon: Command, action: 'theme:dark' },
  { id: 'theme_sys', title: 'Use System Theme', icon: Command, action: 'theme:system' },
];

export function CommandPalette({ isOpen, onClose }) {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const { setTheme } = useTheme();
  const inputRef = useRef(null);

  const filteredCommands = COMMANDS.filter(cmd => 
    cmd.title.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [search]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setSearch('');
    }
  }, [isOpen]);

  const executeCommand = (cmd) => {
    if (cmd.path) {
      navigate(cmd.path);
    } else if (cmd.action?.startsWith('theme:')) {
      setTheme(cmd.action.split(':')[1]);
    }
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, filteredCommands.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
      e.preventDefault();
      executeCommand(filteredCommands[selectedIndex]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          className="relative w-full max-w-xl bg-panel border border-line rounded-xl shadow-2xl overflow-hidden"
        >
          <div className="flex items-center px-4 py-3 border-b border-line bg-surface/30">
            <Search size={18} className="text-secondary mr-3" />
            <input
              ref={inputRef}
              className="flex-1 bg-transparent outline-none text-primary placeholder:text-secondary font-medium"
              placeholder="Type a command or search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <div className="flex items-center gap-1 text-[10px] font-bold text-secondary uppercase tracking-wider bg-surface px-1.5 py-0.5 rounded border border-line">
              ESC
            </div>
          </div>
          <div className="max-h-[60vh] overflow-y-auto custom-scrollbar p-2">
            {filteredCommands.length === 0 ? (
              <div className="p-8 text-center text-secondary">
                <Command size={32} className="mx-auto mb-3 opacity-20" />
                <p className="text-sm font-medium text-slate-400">No commands found</p>
                <p className="text-xs mt-1">Try searching for a tool or action.</p>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredCommands.map((cmd, idx) => {
                  const Icon = cmd.icon;
                  return (
                    <button
                      key={cmd.id}
                      onClick={() => executeCommand(cmd)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors text-sm ${idx === selectedIndex ? 'bg-accent/10 text-accent' : 'text-secondary hover:bg-surface hover:text-primary'}`}
                    >
                      <div className="flex items-center gap-3 font-medium">
                        <Icon size={16} />
                        {cmd.title}
                      </div>
                      <ChevronRight size={14} className={idx === selectedIndex ? 'opacity-100' : 'opacity-0'} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
