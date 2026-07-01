import { useState } from 'react';
import { Network, Folder, File, Code, Database, Globe, ChevronRight, ChevronDown, RefreshCw } from 'lucide-react';
import { Card } from '../components/Card.jsx';
import { Button } from '../components/Button.jsx';
import { useApiQuery } from '../hooks/useApiQuery.js';
import { motion, AnimatePresence } from 'framer-motion';
import { JsonBlock } from '../components/JsonBlock.jsx';

// Recursive Tree Node Component
function SiteMapNode({ node, allNodes, depth = 0 }) {
  const [expanded, setExpanded] = useState(false);
  const children = allNodes.filter(n => n.parent === node._id);
  const hasChildren = children.length > 0;

  const getNodeIcon = (type) => {
    switch (type) {
      case 'domain': return <Globe size={14} className="text-info" />;
      case 'directory': return <Folder size={14} className="text-warning" />;
      case 'endpoint': return <File size={14} className="text-success" />;
      case 'api': return <Database size={14} className="text-error" />;
      case 'static': return <Code size={14} className="text-secondary" />;
      default: return <File size={14} />;
    }
  };

  const getStatusColor = (status) => {
    if (!status) return 'text-secondary';
    if (status < 300) return 'text-success';
    if (status < 400) return 'text-info';
    if (status < 500) return 'text-warning';
    return 'text-error';
  };

  return (
    <div className="font-mono text-sm">
      <div 
        className={`flex items-center gap-2 py-1 px-2 hover:bg-surface rounded-md cursor-pointer group ${depth === 0 ? 'mt-2' : ''}`}
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
        onClick={() => setExpanded(!expanded)}
      >
        <span className="w-4 h-4 flex items-center justify-center text-secondary">
          {hasChildren ? (expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />) : null}
        </span>
        {getNodeIcon(node.type)}
        <span className="font-semibold text-primary group-hover:text-accent transition-colors">
          {node.url.split('/').pop() || node.url}
        </span>
        
        {node.method && (
          <span className={`text-[10px] font-black uppercase tracking-wide ml-2 px-1.5 py-0.5 rounded bg-panel border border-line ${node.method === 'GET' ? 'text-success' : node.method === 'POST' ? 'text-info' : 'text-warning'}`}>
            {node.method}
          </span>
        )}
        
        {node.status && (
          <span className={`text-[10px] ml-1 ${getStatusColor(node.status)}`}>
            [{node.status}]
          </span>
        )}

        {node.riskScore > 0 && (
          <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-error/10 text-error font-bold border border-error/20">
            Risk: {node.riskScore}
          </span>
        )}
      </div>

      <AnimatePresence>
        {expanded && hasChildren && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            {children.map(child => (
              <SiteMapNode key={child._id} node={child} allNodes={allNodes} depth={depth + 1} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SiteMap() {
  const { data, refetch, isLoading } = useApiQuery('sitemap', '/sitemap');
  const nodes = data?.data || [];

  // Group by roots (nodes with no parent)
  const roots = nodes.filter(n => !n.parent);

  return (
    <div className="space-y-6 h-full flex flex-col">
      <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex justify-between items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">Architecture</p>
          <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
            <Network size={24} className="text-accent" />
            Site Map
          </h1>
        </div>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw size={16} className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3 flex-1 min-h-0">
        <Card title="Discovered Asset Tree" className="lg:col-span-2 flex flex-col">
          <div className="flex-1 overflow-auto custom-scrollbar pt-2 pr-2">
            {nodes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-secondary">
                <Network size={48} className="mb-4 opacity-20" />
                <p>No assets discovered yet.</p>
                <p className="text-xs mt-1">Configure Target Scope and use Proxy/Scanner to populate.</p>
              </div>
            ) : (
              roots.map(root => (
                <SiteMapNode key={root._id} node={root} allNodes={nodes} />
              ))
            )}
          </div>
        </Card>

        <Card title="Node Details" className="flex flex-col">
          <div className="flex-1 overflow-auto custom-scrollbar flex items-center justify-center text-secondary text-sm">
            Select a node from the tree to view its detailed properties, parameters, and risk indicators.
          </div>
        </Card>
      </div>
    </div>
  );
}
