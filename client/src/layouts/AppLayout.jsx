import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Activity, FileText, Gauge, LogOut, Radar, Repeat, Search, Settings, ShieldCheck, SlidersHorizontal, Target, User, Workflow, Menu, Bell, ChevronRight, ChevronLeft, Terminal, Crosshair, Network, Library } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocketEvents } from '../context/SocketContext.jsx';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { KeyboardShortcuts } from '../components/KeyboardShortcuts.jsx';
import { SessionExpiredModal } from '../components/SessionExpiredModal.jsx';
import { WorkspaceSwitcher } from '../components/WorkspaceSwitcher.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { CommandPalette } from '../components/CommandPalette.jsx';
import { useRef } from 'react';

const links = [
  ['Dashboard', '/', Gauge],
  ['Target Scope', '/scope', Crosshair],
  ['Site Map', '/sitemap', Network],
  ['Library', '/collections', Library],
  ['Projects', '/projects', Target],
  ['Proxy', '/proxy', Radar],
  ['Repeater', '/repeater', Repeat],
  ['Decoder', '/decoder', SlidersHorizontal],
  ['Scanner', '/scanner', ShieldCheck],
  ['Intruder', '/intruder', Workflow],
  ['Reports', '/reports', FileText],
  ['Logger', '/logger', Terminal],
  ['Search', '/search', Search],
  ['Settings', '/settings', Settings],
  ['Profile', '/profile', User]
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const socket = useSocketEvents();
  const navigate = useNavigate();
  const location = useLocation();
  const latest = socket?.events?.[0];

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const searchInputRef = useRef(null);

  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen bg-ink flex overflow-hidden">
      <KeyboardShortcuts 
        onCommandPalette={() => setShowCommandPalette(true)} 
        onGlobalSearch={() => searchInputRef.current?.focus()} 
      />
      <CommandPalette isOpen={showCommandPalette} onClose={() => setShowCommandPalette(false)} />
      <SessionExpiredModal />
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 260 : 72 }}
        className="bg-surface/40 backdrop-blur-md z-20 flex-shrink-0 flex flex-col border-r border-line hidden md:flex"
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-4">
          <div className={`flex items-center gap-3 overflow-hidden ${!sidebarOpen && 'hidden'}`}>
            <div className="flex-shrink-0 rounded-md bg-accent p-1.5 text-white">
              <ShieldCheck size={22} />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white leading-tight">Inspectra</p>
              <p className="text-[10px] uppercase tracking-widest text-secondary">Enterprise</p>
            </div>
          </div>
          {!sidebarOpen && (
             <div className="flex-shrink-0 mx-auto rounded-md bg-accent p-1.5 text-white">
               <ShieldCheck size={22} />
             </div>
          )}
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-secondary hover:text-white transition-colors"
          >
            {sidebarOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} className="mx-auto" />}
          </button>
        </div>

        <div className="px-3 pt-4">
          <WorkspaceSwitcher sidebarOpen={sidebarOpen} />
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden p-3 space-y-1">
          {links.map(([label, href, Icon]) => (
            <NavLink
              key={href}
              to={href}
              end={href === '/'}
              className={({ isActive }) => `group flex items-center rounded-md px-3 py-2.5 text-sm font-medium transition-all ${isActive ? 'bg-accent/10 text-accent border border-accent/20' : 'text-secondary hover:bg-surface hover:text-primary border border-transparent'}`}
              title={!sidebarOpen ? label : undefined}
            >
              <Icon size={18} className="flex-shrink-0" />
              <span className={`ml-3 whitespace-nowrap transition-opacity duration-200 ${!sidebarOpen && 'opacity-0 hidden'}`}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t border-line p-4">
          <div className={`mb-4 rounded-md bg-surface/50 p-3 text-xs border border-line ${!sidebarOpen && 'hidden'}`}>
            <div className="mb-1.5 flex items-center gap-2 text-primary font-medium">
              <Activity size={14} className="text-info" /> System Stream
            </div>
            <p className="truncate text-secondary">{latest ? `${latest.event} - ${new Date(latest.at).toLocaleTimeString()}` : 'Awaiting events...'}</p>
          </div>
          
          <div className="flex items-center justify-between gap-3">
            <div className={`flex items-center gap-3 overflow-hidden ${!sidebarOpen && 'hidden'}`}>
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-accent to-orange-500 flex items-center justify-center text-white font-bold text-sm">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-primary">{user?.name}</p>
                <p className="truncate text-xs text-secondary capitalize">{user?.role}</p>
              </div>
            </div>
            <button 
              aria-label="Logout" 
              className={`rounded-md p-2 text-secondary hover:bg-surface hover:text-accent transition-colors ${!sidebarOpen && 'mx-auto'}`}
              onClick={async () => { await logout(); navigate('/login'); }}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Navigation */}
        <header className="h-16 bg-surface/40 backdrop-blur-md border-b border-line flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4 flex-1">
            <button className="md:hidden text-secondary hover:text-primary">
              <Menu size={24} />
            </button>
            <form 
              className="hidden sm:flex items-center bg-surface border border-line rounded-md px-3 py-1.5 w-96 max-w-full focus-within:border-accent focus-within:ring-1 focus-within:ring-accent/50 transition-all"
              onSubmit={(e) => {
                e.preventDefault();
                const q = e.target.search.value;
                if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
              }}
            >
              <Search size={16} className="text-secondary mr-2" />
              <input 
                ref={searchInputRef}
                name="search"
                type="text" 
                placeholder="Search projects, IPs, vulnerabilities... (Ctrl+K)" 
                className="bg-transparent border-none outline-none text-sm text-primary w-full placeholder:text-secondary"
              />
            </form>
          </div>
          <div className="flex items-center gap-4 relative">
            <button 
              className={`relative p-2 transition-colors rounded-full ${showNotifications ? 'bg-surface text-primary' : 'text-secondary hover:text-primary'}`}
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell size={20} />
              {socket?.events?.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full border border-ink animate-pulse"></span>
              )}
            </button>
            
            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full right-0 mt-2 w-80 bg-panel border border-line rounded-xl shadow-2xl overflow-hidden z-50"
                >
                  <div className="p-3 border-b border-line bg-surface/50 flex items-center justify-between">
                    <h3 className="font-semibold text-primary text-sm">Recent Notifications</h3>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                    {socket?.events?.slice(0, 5).map((ev, i) => (
                      <div key={i} className="p-3 border-b border-line/50 hover:bg-surface/50 transition-colors">
                        <p className="text-xs font-semibold text-primary mb-1">{ev.data?.title || ev.event}</p>
                        <p className="text-[10px] text-secondary">{new Date(ev.at).toLocaleString()}</p>
                      </div>
                    )) || (
                      <div className="p-6 text-center text-secondary">
                        <Bell size={24} className="mx-auto mb-2 opacity-20" />
                        <p className="text-xs">No recent notifications</p>
                      </div>
                    )}
                  </div>
                  <div className="p-2 bg-surface/50 text-center border-t border-line">
                    <button onClick={() => { setShowNotifications(false); navigate('/notifications'); }} className="text-xs text-secondary hover:text-primary font-medium w-full p-2">View All History</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
