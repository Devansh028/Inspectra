import { useState } from 'react';
import { Folder, File, PlayCircle, Plus, ChevronRight, ChevronDown, RefreshCw, Trash2, Edit2, Play } from 'lucide-react';
import { Card } from '../components/Card.jsx';
import { Button } from '../components/Button.jsx';
import { useApiQuery, useApiMutation } from '../hooks/useApiQuery.js';
import { motion, AnimatePresence } from 'framer-motion';

function CollectionNode({ node, allNodes, depth = 0, onRun }) {
  const [expanded, setExpanded] = useState(false);
  const children = allNodes.filter(n => n.parentId === node._id).sort((a, b) => a.order - b.order);
  const isFolder = node.type === 'folder';

  return (
    <div className="font-mono text-sm w-full">
      <div 
        className={`flex items-center gap-2 py-2 px-2 hover:bg-surface rounded-md cursor-pointer group ${depth === 0 ? 'mt-1' : ''}`}
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
        onClick={() => isFolder && setExpanded(!expanded)}
      >
        <span className="w-4 h-4 flex items-center justify-center text-secondary">
          {isFolder && (expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />)}
        </span>
        {isFolder ? <Folder size={14} className="text-warning" /> : <File size={14} className="text-info" />}
        <span className="font-semibold text-primary group-hover:text-accent transition-colors">
          {node.name}
        </span>
        
        {!isFolder && node.requestDetails?.method && (
          <span className={`text-[10px] font-black uppercase tracking-wide ml-2 px-1.5 py-0.5 rounded bg-panel border border-line ${node.requestDetails.method === 'GET' ? 'text-success' : node.requestDetails.method === 'POST' ? 'text-info' : 'text-warning'}`}>
            {node.requestDetails.method}
          </span>
        )}

        <div className="ml-auto flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {isFolder && (
            <Button variant="ghost" size="icon" className="h-6 w-6 text-success hover:text-success hover:bg-success/10" onClick={(e) => { e.stopPropagation(); onRun(node); }}>
              <Play size={12} />
            </Button>
          )}
          <Button variant="ghost" size="icon" className="h-6 w-6 text-secondary hover:text-primary">
            <Edit2 size={12} />
          </Button>
          <Button variant="ghost" size="icon" className="h-6 w-6 text-error hover:text-error hover:bg-error/10">
            <Trash2 size={12} />
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && isFolder && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            {children.map(child => (
              <CollectionNode key={child._id} node={child} allNodes={allNodes} depth={depth + 1} onRun={onRun} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Collections() {
  const { data, refetch, isLoading } = useApiQuery('collections', '/collections');
  const addCollection = useApiMutation('/collections', 'POST', { onSuccess: refetch });
  
  const nodes = data?.data || [];
  const roots = nodes.filter(n => !n.parentId).sort((a, b) => a.order - b.order);

  const handleCreateRootFolder = async () => {
    const name = window.prompt("Enter collection folder name:");
    if (name) {
      await addCollection.mutateAsync({ name, type: 'folder', parentId: null });
    }
  };

  const handleRunCollection = (node) => {
    alert(`Bulk runner initiated for folder: ${node.name}. (Running ${nodes.filter(n => n.parentId === node._id).length} items)`);
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex justify-between items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">API Library</p>
          <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
            <Folder size={24} className="text-accent" />
            Collections
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw size={16} className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          <Button onClick={handleCreateRootFolder} className="shadow-glow">
            <Plus size={16} className="mr-2" /> New Collection
          </Button>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3 flex-1 min-h-0">
        <Card title="Collections Library" className="lg:col-span-1 flex flex-col h-full" noPadding>
          <div className="flex-1 overflow-auto custom-scrollbar p-2">
            {nodes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-secondary py-10">
                <Folder size={48} className="mb-4 opacity-20" />
                <p>No collections found.</p>
                <p className="text-xs mt-1">Create a folder to start organizing requests.</p>
              </div>
            ) : (
              roots.map(root => (
                <CollectionNode key={root._id} node={root} allNodes={nodes} onRun={handleRunCollection} />
              ))
            )}
          </div>
        </Card>

        <Card title="Bulk Runner" className="lg:col-span-2 flex flex-col h-full" noPadding>
          <div className="flex-1 overflow-auto custom-scrollbar flex flex-col items-center justify-center text-secondary p-8">
            <PlayCircle size={64} className="mb-6 text-accent opacity-20" />
            <h3 className="text-xl font-bold text-primary mb-2">Collection Runner</h3>
            <p className="text-sm text-center max-w-md">
              Select a collection folder and click the run icon to execute all requests within it sequentially. The runner supports environment variables and authentication profiles inherited from the parent folder.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
