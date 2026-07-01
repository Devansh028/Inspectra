import { useState } from 'react';
import { Plus, Trash2, Crosshair, CheckCircle2, XCircle, Globe, Terminal, FileCode, Check, Copy } from 'lucide-react';
import { Card } from '../components/Card.jsx';
import { Button } from '../components/Button.jsx';
import { useApiQuery, useApiMutation } from '../hooks/useApiQuery.js';
import { motion, AnimatePresence } from 'framer-motion';

export function Scope() {
  const { data, refetch } = useApiQuery('scope', '/scope');
  const addRule = useApiMutation('/scope', 'POST', { onSuccess: refetch });
  const deleteRule = useApiMutation((id) => `/scope/${id}`, 'DELETE', { onSuccess: refetch });
  const toggleRule = useApiMutation((id) => `/scope/${id}`, 'PATCH', { onSuccess: refetch });

  const [type, setType] = useState('include');
  const [ruleType, setRuleType] = useState('domain');
  const [pattern, setPattern] = useState('');
  const [description, setDescription] = useState('');

  const rules = data?.data || [];
  const includes = rules.filter(r => r.type === 'include');
  const excludes = rules.filter(r => r.type === 'exclude');

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!pattern.trim()) return;
    await addRule.mutateAsync({ type, ruleType, pattern, description });
    setPattern('');
    setDescription('');
  };

  const getRuleIcon = (type) => {
    switch (type) {
      case 'domain': return <Globe size={14} className="text-info" />;
      case 'regex': return <Terminal size={14} className="text-warning" />;
      case 'wildcard': return <FileCode size={14} className="text-success" />;
      default: return <Globe size={14} />;
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
        <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">Target Control</p>
        <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
          <Crosshair size={24} className="text-accent" />
          Scope Management
        </h1>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Add Scope Rule" className="lg:col-span-1 h-fit border-accent/20">
          <form onSubmit={handleAdd} className="space-y-4 pt-2">
            <div>
              <label className="text-xs text-secondary mb-1 block">Rule Effect</label>
              <div className="flex gap-2">
                <Button 
                  type="button"
                  variant={type === 'include' ? 'primary' : 'outline'} 
                  className={`flex-1 ${type === 'include' ? 'bg-success/20 text-success border-success/50 hover:bg-success/30' : ''}`}
                  onClick={() => setType('include')}
                >
                  <CheckCircle2 size={16} className="mr-1" /> Include
                </Button>
                <Button 
                  type="button"
                  variant={type === 'exclude' ? 'primary' : 'outline'} 
                  className={`flex-1 ${type === 'exclude' ? 'bg-error/20 text-error border-error/50 hover:bg-error/30' : ''}`}
                  onClick={() => setType('exclude')}
                >
                  <XCircle size={16} className="mr-1" /> Exclude
                </Button>
              </div>
            </div>

            <div>
              <label className="text-xs text-secondary mb-1 block">Match Type</label>
              <div className="flex gap-2 p-1 bg-surface border border-line rounded-lg">
                {['domain', 'regex', 'wildcard'].map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setRuleType(t)}
                    className={`flex-1 capitalize text-xs py-1.5 rounded-md transition-all ${ruleType === t ? 'bg-panel text-primary shadow-sm border border-line/50' : 'text-secondary hover:text-primary'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs text-secondary mb-1 block">Target Pattern</label>
              <input
                className="field w-full"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder={ruleType === 'domain' ? 'example.com' : ruleType === 'regex' ? '^https?://.*\\.example\\.com/' : '*.example.com'}
                required
              />
            </div>
            
            <div>
              <label className="text-xs text-secondary mb-1 block">Notes / Description (Optional)</label>
              <input
                className="field w-full"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Production API"
              />
            </div>

            <Button type="submit" className="w-full shadow-glow" disabled={addRule.isPending}>
              {addRule.isPending ? 'Adding...' : <><Plus size={16} className="mr-1" /> Add Rule</>}
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card title="In-Scope Targets" 
            headerAction={<span className="bg-success/10 text-success text-xs px-2 py-0.5 rounded-full font-bold">{includes.length}</span>}
            className="border-success/20"
          >
            <div className="space-y-2 mt-2">
              <AnimatePresence>
                {includes.length === 0 ? (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-secondary italic text-center py-4">No include rules defined. All traffic is considered out of scope.</motion.p>
                ) : (
                  includes.map(rule => (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}
                      key={rule._id} 
                      className={`flex items-center justify-between p-3 rounded-md border ${rule.isActive ? 'bg-success/5 border-success/20' : 'bg-surface border-line opacity-50'}`}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="p-1.5 bg-panel rounded-md border border-line">{getRuleIcon(rule.ruleType)}</div>
                        <div className="truncate">
                          <p className="text-sm font-mono text-primary font-bold">{rule.pattern}</p>
                          {rule.description && <p className="text-xs text-secondary">{rule.description}</p>}
                        </div>
                      </div>
                      <div className="flex gap-2 items-center pl-4 shrink-0">
                        <button onClick={() => toggleRule.mutate(rule._id)} className="text-xs font-semibold text-secondary hover:text-primary transition-colors">
                          {rule.isActive ? 'Active' : 'Disabled'}
                        </button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-error hover:bg-error/10 hover:text-error" onClick={() => deleteRule.mutate(rule._id)}>
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </Card>

          <Card title="Out-of-Scope Targets" 
            headerAction={<span className="bg-error/10 text-error text-xs px-2 py-0.5 rounded-full font-bold">{excludes.length}</span>}
            className="border-error/20"
          >
            <div className="space-y-2 mt-2">
              <AnimatePresence>
                {excludes.length === 0 ? (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-secondary italic text-center py-4">No exclude rules defined.</motion.p>
                ) : (
                  excludes.map(rule => (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}
                      key={rule._id} 
                      className={`flex items-center justify-between p-3 rounded-md border ${rule.isActive ? 'bg-error/5 border-error/20' : 'bg-surface border-line opacity-50'}`}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="p-1.5 bg-panel rounded-md border border-line">{getRuleIcon(rule.ruleType)}</div>
                        <div className="truncate">
                          <p className="text-sm font-mono text-primary font-bold">{rule.pattern}</p>
                          {rule.description && <p className="text-xs text-secondary">{rule.description}</p>}
                        </div>
                      </div>
                      <div className="flex gap-2 items-center pl-4 shrink-0">
                        <button onClick={() => toggleRule.mutate(rule._id)} className="text-xs font-semibold text-secondary hover:text-primary transition-colors">
                          {rule.isActive ? 'Active' : 'Disabled'}
                        </button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-error hover:bg-error/10 hover:text-error" onClick={() => deleteRule.mutate(rule._id)}>
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
