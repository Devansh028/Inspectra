import { Save, User, Shield, Key } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { api, errorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { motion } from 'framer-motion';
import { Monitor, Smartphone, Trash2, KeyRound, Plus, Copy, Check } from 'lucide-react';
import { useEffect } from 'react';

export function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', password: '' });
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  
  const [sessions, setSessions] = useState([]);
  const [tokens, setTokens] = useState([]);
  const [newTokenName, setNewTokenName] = useState('');
  const [newTokenSecret, setNewTokenSecret] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadSessions();
    loadTokens();
  }, []);

  const loadSessions = async () => {
    try {
      const { data } = await api.get('/auth/sessions');
      setSessions(data.sessions || []);
    } catch (e) {
      console.error(e);
    }
  };

  const loadTokens = async () => {
    try {
      const { data } = await api.get('/api-tokens');
      setTokens(data.tokens || []);
    } catch (e) {
      console.error(e);
    }
  };

  const revokeSession = async (id) => {
    try {
      await api.delete(`/auth/sessions/${id}`);
      setSessions(sessions.filter(s => s.id !== id));
      toast.notify('Session revoked', 'success');
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    }
  };

  const createToken = async (e) => {
    e.preventDefault();
    if (!newTokenName) return;
    try {
      const { data } = await api.post('/api-tokens', { name: newTokenName });
      setNewTokenSecret(data.token);
      setNewTokenName('');
      loadTokens();
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    }
  };

  const revokeToken = async (id) => {
    try {
      await api.delete(`/api-tokens/${id}`);
      setTokens(tokens.filter(t => t._id !== id));
      toast.notify('Token revoked', 'success');
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    }
  };

  const copyToken = () => {
    navigator.clipboard.writeText(newTokenSecret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const save = async () => {
    setLoading(true);
    try {
      const payload = { name: form.name, email: form.email };
      if (form.password) payload.password = form.password;
      const { data } = await api.put('/auth/profile', payload);
      updateUser(data.user);
      setForm({ ...form, password: '' });
      toast.notify('Profile updated successfully', 'success');
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-4xl mx-auto">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">Identity</p>
        <h1 className="text-2xl font-bold text-primary">User Profile</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_2fr]">
        <div className="space-y-6">
          <Card className="flex flex-col items-center justify-center py-8 text-center" noPadding>
            <div className="w-24 h-24 rounded-full bg-surface border border-line flex items-center justify-center text-3xl font-bold text-accent mb-4">
              {user?.name?.charAt(0).toUpperCase() || <User size={32} />}
            </div>
            <h2 className="text-lg font-bold text-primary">{user?.name}</h2>
            <p className="text-sm text-secondary mb-4">{user?.email}</p>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-line text-xs font-bold uppercase tracking-wider text-secondary">
              <Shield size={14} /> {user?.role || 'User'}
            </span>
          </Card>
        </div>

        <Card 
          title="Account Information" 
          action={
            <Button onClick={save} disabled={loading || !form.name || !form.email} className="shadow-glow">
              <Save size={16} /> {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          }
        >
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Full Name</label>
                <input 
                  className="field" 
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })} 
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="label">Email Address</label>
                <input 
                  className="field" 
                  type="email" 
                  value={form.email} 
                  onChange={(e) => setForm({ ...form, email: e.target.value })} 
                  placeholder="john@example.com"
                />
              </div>
            </div>
            
            <div className="pt-4 mt-4 border-t border-line/50">
              <h3 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
                <Key size={16} className="text-accent" /> Security
              </h3>
              <div className="md:w-1/2">
                <label className="label">New Password</label>
                <input 
                  className="field" 
                  type="password" 
                  minLength="8" 
                  value={form.password} 
                  onChange={(e) => setForm({ ...form, password: e.target.value })} 
                  placeholder="Leave blank to keep current"
                />
                <p className="text-[10px] text-secondary mt-1">Must be at least 8 characters long.</p>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Active Sessions">
          <div className="space-y-3">
            {sessions.map((session) => (
              <div key={session.id} className="flex items-center justify-between p-3 rounded-xl border border-line bg-surface/30">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-surface border border-line flex items-center justify-center text-accent">
                    {session.userAgent?.toLowerCase().includes('mobile') ? <Smartphone size={20} /> : <Monitor size={20} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-primary">
                        {session.ipAddress}
                      </p>
                      {session.isCurrent && (
                        <span className="text-[10px] uppercase tracking-wider bg-accent/20 text-accent px-1.5 py-0.5 rounded">Current</span>
                      )}
                    </div>
                    <p className="text-xs text-secondary truncate max-w-[200px] md:max-w-sm" title={session.userAgent}>
                      {session.userAgent || 'Unknown Device'}
                    </p>
                  </div>
                </div>
                {!session.isCurrent && (
                  <button onClick={() => revokeSession(session.id)} className="p-2 text-secondary hover:text-error hover:bg-error/10 rounded-lg transition-colors">
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card title="API Tokens">
          <div className="space-y-6">
            <form onSubmit={createToken} className="flex gap-2">
              <input 
                type="text" 
                value={newTokenName} 
                onChange={e => setNewTokenName(e.target.value)} 
                placeholder="Token name (e.g., CI/CD Pipeline)" 
                className="field flex-1" 
              />
              <Button type="submit" disabled={!newTokenName}>
                <Plus size={16} /> Generate
              </Button>
            </form>

            {newTokenSecret && (
              <div className="p-4 bg-accent/10 border border-accent/20 rounded-xl">
                <p className="text-sm font-semibold text-accent mb-2">Save your API token</p>
                <p className="text-xs text-secondary mb-3">This is the only time it will be shown. Keep it safe.</p>
                <div className="flex gap-2">
                  <code className="flex-1 p-2 bg-black/50 border border-line rounded-lg text-sm text-primary font-mono overflow-x-auto">
                    {newTokenSecret}
                  </code>
                  <Button onClick={copyToken} variant="secondary">
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-3 mt-4 border-t border-line/50 pt-4">
              {tokens.map((token) => (
                <div key={token._id} className="flex items-center justify-between p-3 rounded-xl border border-line bg-surface/30">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-surface border border-line flex items-center justify-center text-secondary">
                      <KeyRound size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-primary">{token.name}</p>
                      <p className="text-xs text-secondary">Created {new Date(token.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <button onClick={() => revokeToken(token._id)} className="p-1.5 text-secondary hover:text-error hover:bg-error/10 rounded-lg transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {tokens.length === 0 && (
                <p className="text-sm text-secondary text-center py-4">No active API tokens</p>
              )}
            </div>
          </div>
        </Card>
      </div>
    </motion.div>
  );
}
