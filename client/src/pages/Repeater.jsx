import { useState } from 'react';
import { History, ChevronRight, Plus, X } from 'lucide-react';
import { Button } from '../components/Button.jsx';
import { api, errorMessage } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { motion, AnimatePresence } from 'framer-motion';
import { RequestEditor } from '../components/repeater/RequestEditor.jsx';
import { ResponseViewer } from '../components/repeater/ResponseViewer.jsx';
import { SplitPane } from '../components/SplitPane.jsx';

const templates = {
  json: { method: 'POST', url: 'https://example.com/api', headers: '{\n  "Content-Type": "application/json",\n  "Accept": "application/json"\n}', body: '{\n  "username": "admin",\n  "password": "password123"\n}' },
  xml: { method: 'POST', url: 'https://example.com/soap', headers: '{\n  "Content-Type": "application/xml"\n}', body: '<?xml version="1.0"?>\n<request>\n  <query>test</query>\n</request>' },
  graphql: { method: 'POST', url: 'https://example.com/graphql', headers: '{\n  "Content-Type": "application/json"\n}', body: '{\n  "query": "query {\\n  users {\\n    id\\n    name\\n  }\\n}",\n  "variables": {}\n}' }
};

export function Repeater() {
  const [tabs, setTabs] = useState([{
    id: 'tab-1',
    name: 'Request 1',
    request: { method: 'GET', url: 'https://example.com', headers: '{\n  "accept": "text/html"\n}', body: '' },
    response: null,
    loading: false
  }]);
  const [activeTabId, setActiveTabId] = useState('tab-1');
  
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const toast = useToast();

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  const updateActiveTab = (updates) => {
    setTabs(tabs.map(tab => tab.id === activeTabId ? { ...tab, ...updates } : tab));
  };

  const addTab = () => {
    const newId = `tab-${Date.now()}`;
    setTabs([...tabs, {
      id: newId,
      name: `Request ${tabs.length + 1}`,
      request: { method: 'GET', url: 'https://example.com', headers: '{\n  "accept": "text/html"\n}', body: '' },
      response: null,
      loading: false
    }]);
    setActiveTabId(newId);
  };

  const closeTab = (e, id) => {
    e.stopPropagation();
    if (tabs.length === 1) return;
    const newTabs = tabs.filter(t => t.id !== id);
    setTabs(newTabs);
    if (activeTabId === id) {
      setActiveTabId(newTabs[newTabs.length - 1].id);
    }
  };

  async function send() {
    updateActiveTab({ loading: true });
    try {
      const { data } = await api.post('/tools/repeater/send', {
        method: activeTab.request.method,
        url: activeTab.request.url,
        headers: JSON.parse(activeTab.request.headers || '{}'),
        body: activeTab.request.body
      });
      updateActiveTab({ response: data.response });
      setHistory(prev => [{ id: Date.now(), request: activeTab.request, response: data.response }, ...prev].slice(0, 15));
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    } finally {
      updateActiveTab({ loading: false });
    }
  }

  const loadHistoryItem = (item) => {
    updateActiveTab({ request: item.request, response: item.response });
    setShowHistory(false);
  };

  const applyTemplate = (key) => {
    updateActiveTab({ request: templates[key] });
    toast.notify(`Applied ${key.toUpperCase()} template`, 'info');
  };

  const copyToClipboard = (text, type) => {
    if (!text) return;
    navigator.clipboard.writeText(typeof text === 'string' ? text : JSON.stringify(text, null, 2));
    toast.notify(`${type} copied to clipboard`, 'success');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 h-full flex flex-col">
      <div className="flex-shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar flex-1 mr-4 pb-1">
          {tabs.map((tab) => (
            <div 
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
                activeTabId === tab.id 
                  ? 'bg-accent/10 border-accent/30 text-accent' 
                  : 'bg-surface border-line text-secondary hover:text-primary hover:border-line/80'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${activeTabId === tab.id ? 'bg-accent' : 'bg-secondary/50'}`}></span>
              {tab.name}
              {tabs.length > 1 && (
                <button onClick={(e) => closeTab(e, tab.id)} className="ml-1 p-0.5 rounded-md hover:bg-black/20 text-secondary hover:text-primary transition-colors">
                  <X size={12} />
                </button>
              )}
            </div>
          ))}
          <button onClick={addTab} className="p-1.5 rounded-lg border border-line bg-surface text-secondary hover:text-primary hover:border-line/80 transition-colors">
            <Plus size={16} />
          </button>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Button variant="secondary" onClick={() => setShowHistory(!showHistory)} className="relative">
            <History size={16} /> History
            {history.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-accent text-[9px] font-bold text-white rounded-full flex items-center justify-center">
                {history.length}
              </span>
            )}
          </Button>
        </div>
      </div>

      <div className="flex-1 flex gap-4 min-h-0 relative">
        <SplitPane
          initialLeftWidth={50}
          minWidth={30}
          leftPane={
            <RequestEditor 
              request={activeTab.request} 
              onChange={(req) => updateActiveTab({ request: req })} 
              onSend={send} 
              loading={activeTab.loading} 
              onCopy={() => copyToClipboard(activeTab.request, 'Request')}
              onApplyTemplate={applyTemplate}
            />
          }
          rightPane={
            <ResponseViewer 
              response={activeTab.response} 
              onCopy={() => copyToClipboard(activeTab.response, 'Response')}
            />
          }
        />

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
                <h3 className="font-bold text-primary flex items-center gap-2"><History size={16} /> Request History</h3>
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
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-accent">{item.request.method}</span>
                        {item.response && <span className="px-2 py-0.5 rounded border text-[11px] font-bold bg-slate-500/10 text-slate-300 border-slate-500/20">{item.response.statusCode}</span>}
                      </div>
                      <p className="text-xs text-secondary font-mono truncate max-w-[260px]">{item.request.url}</p>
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
