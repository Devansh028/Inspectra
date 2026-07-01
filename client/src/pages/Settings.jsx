import { Save, Settings2, Palette, Network, Clock, Download } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../components/Button.jsx';
import { Card } from '../components/Card.jsx';
import { api, errorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, UserPlus, UserMinus, ShieldAlert, Key } from 'lucide-react';

export function Settings() {
  const { user, updateUser } = useAuth();
  const { activeWorkspace, refreshWorkspaces } = useWorkspace();
  const toast = useToast();
  const [settings, setSettings] = useState(user?.preferences || {});
  const [loading, setLoading] = useState(false);
  
  // Workspace State
  const [workspaceName, setWorkspaceName] = useState(activeWorkspace?.name || '');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('viewer');
  const [isUpdatingWorkspace, setIsUpdatingWorkspace] = useState(false);

  const save = async () => {
    setLoading(true);
    try {
      const { data } = await api.put('/tools/settings', settings);
      updateUser({ ...user, preferences: data.preferences });
      toast.notify('Settings saved successfully', 'success');
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateWorkspace = async () => {
    if (!activeWorkspace || !workspaceName) return;
    setIsUpdatingWorkspace(true);
    try {
      await api.put(`/workspaces/${activeWorkspace._id}`, { name: workspaceName });
      await refreshWorkspaces();
      toast.notify('Workspace updated successfully', 'success');
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    } finally {
      setIsUpdatingWorkspace(false);
    }
  };

  const handleInviteMember = async (e) => {
    e.preventDefault();
    if (!activeWorkspace || !inviteEmail) return;
    setIsUpdatingWorkspace(true);
    try {
      await api.post(`/workspaces/${activeWorkspace._id}/members`, { email: inviteEmail, role: inviteRole });
      await refreshWorkspaces();
      setInviteEmail('');
      toast.notify('Member invited successfully', 'success');
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    } finally {
      setIsUpdatingWorkspace(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!activeWorkspace || !window.confirm('Are you sure you want to remove this member?')) return;
    try {
      await api.delete(`/workspaces/${activeWorkspace._id}/members/${userId}`);
      await refreshWorkspaces();
      toast.notify('Member removed successfully', 'success');
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    if (!activeWorkspace) return;
    try {
      await api.put(`/workspaces/${activeWorkspace._id}/members/${userId}`, { role: newRole });
      await refreshWorkspaces();
      toast.notify('Role updated successfully', 'success');
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    }
  };

  const myRole = activeWorkspace?.members?.find(m => m.user?._id === user?._id)?.role || 'viewer';
  const isAdmin = myRole === 'owner' || myRole === 'admin';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-4xl mx-auto">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-1">Workspace</p>
        <h1 className="text-2xl font-bold text-primary">Application Settings</h1>
      </div>

      <Card 
        title="Preferences" 
        action={
          <Button onClick={save} disabled={loading} className="shadow-glow">
            <Save size={16} /> {loading ? 'Saving...' : 'Save Settings'}
          </Button>
        }
      >
        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
                <Palette size={16} className="text-accent" /> Appearance
              </h3>
              <label className="block">
                <span className="label">Interface Theme</span>
                <select 
                  className="field mt-1" 
                  value={settings.theme || 'dark'} 
                  onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
                >
                  <option value="dark">Dark Theme (Default)</option>
                  <option value="system">System Preference</option>
                  <option value="light">Light Theme</option>
                </select>
              </label>
            </div>
            
            <div>
              <h3 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
                <Download size={16} className="text-accent" /> Deliverables
              </h3>
              <label className="block">
                <span className="label">Default Export Format</span>
                <select 
                  className="field mt-1" 
                  value={settings.exportFormat || 'json'} 
                  onChange={(e) => setSettings({ ...settings, exportFormat: e.target.value })}
                >
                  <option value="json">JSON Data</option>
                  <option value="csv">CSV Spreadsheet</option>
                  <option value="pdf">PDF Document</option>
                  <option value="html">Interactive HTML</option>
                </select>
              </label>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
                <Network size={16} className="text-accent" /> Network
              </h3>
              <label className="block">
                <span className="label">Proxy Interception Port</span>
                <input 
                  className="field mt-1" 
                  type="number" 
                  value={settings.proxyPort || 8081} 
                  onChange={(e) => setSettings({ ...settings, proxyPort: Number(e.target.value) })} 
                />
                <p className="text-[10px] text-secondary mt-1">Port used by the local proxy server.</p>
              </label>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
                <Clock size={16} className="text-accent" /> Scanner
              </h3>
              <label className="block">
                <span className="label">Scanner Request Timeout (ms)</span>
                <input 
                  className="field mt-1" 
                  type="number" 
                  value={settings.scannerTimeout || 12000} 
                  onChange={(e) => setSettings({ ...settings, scannerTimeout: Number(e.target.value) })} 
                />
                <p className="text-[10px] text-secondary mt-1">Maximum time to wait for a response during vulnerability scans.</p>
              </label>
            </div>
          </div>
        </div>
      </Card>

      {/* Workspace Management Section */}
      {activeWorkspace && (
        <Card title="Workspace Management">
          <div className="space-y-8">
            {/* General Workspace Settings */}
            <div>
              <h3 className="text-sm font-semibold text-primary mb-3">General Settings</h3>
              <div className="flex gap-4">
                <input 
                  type="text" 
                  value={workspaceName} 
                  onChange={e => setWorkspaceName(e.target.value)} 
                  className="field flex-1" 
                  placeholder="Workspace Name"
                  disabled={!isAdmin}
                />
                {isAdmin && (
                  <Button onClick={handleUpdateWorkspace} disabled={isUpdatingWorkspace || workspaceName === activeWorkspace.name}>
                    Update Name
                  </Button>
                )}
              </div>
            </div>

            {/* Team Management */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-primary flex items-center gap-2">
                  <Users size={16} className="text-accent" /> Team Members
                </h3>
                <div className="text-xs text-secondary bg-surface px-2 py-1 rounded-md border border-line">
                  Your Role: <span className="text-primary font-medium capitalize">{myRole}</span>
                </div>
              </div>

              {/* Invite Form */}
              {isAdmin && (
                <form onSubmit={handleInviteMember} className="flex gap-3 mb-6 p-4 bg-surface/30 rounded-xl border border-line/50">
                  <input 
                    type="email" 
                    value={inviteEmail} 
                    onChange={e => setInviteEmail(e.target.value)} 
                    placeholder="Enter email address..." 
                    className="field flex-1" 
                    required 
                  />
                  <select 
                    value={inviteRole} 
                    onChange={e => setInviteRole(e.target.value)} 
                    className="field w-32"
                  >
                    <option value="viewer">Viewer</option>
                    <option value="analyst">Analyst</option>
                    <option value="admin">Admin</option>
                  </select>
                  <Button type="submit" disabled={isUpdatingWorkspace || !inviteEmail}>
                    <UserPlus size={16} /> Invite
                  </Button>
                </form>
              )}

              {/* Members List */}
              <div className="space-y-2">
                {activeWorkspace.members?.map((member) => (
                  <div key={member.user?._id} className="flex items-center justify-between p-3 rounded-xl border border-line bg-surface/30 hover:bg-surface/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent/50 to-primary/50 flex items-center justify-center text-white font-bold text-xs uppercase shadow-inner border border-white/10">
                        {member.user?.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-primary leading-none mb-1">
                          {member.user?.name || 'Unknown'} {member.user?._id === user?._id && <span className="text-xs text-secondary font-normal">(You)</span>}
                        </p>
                        <p className="text-xs text-secondary leading-none">{member.user?.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {isAdmin && member.user?._id !== activeWorkspace.owner ? (
                        <select
                          value={member.role}
                          onChange={(e) => handleChangeRole(member.user._id, e.target.value)}
                          disabled={member.role === 'owner' && myRole !== 'owner'}
                          className="text-xs bg-transparent border-line rounded-md text-primary focus:ring-1 focus:ring-accent outline-none"
                        >
                          {member.role === 'owner' && <option value="owner">Owner</option>}
                          <option value="admin">Admin</option>
                          <option value="analyst">Analyst</option>
                          <option value="viewer">Viewer</option>
                        </select>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs text-secondary bg-surface px-2 py-1 rounded-md border border-line">
                          {member.role === 'owner' ? <Key size={12} className="text-amber-400" /> : <ShieldAlert size={12} />}
                          <span className="capitalize">{member.role}</span>
                        </div>
                      )}

                      {isAdmin && member.user?._id !== activeWorkspace.owner && member.user?._id !== user?._id && (
                        <button 
                          onClick={() => handleRemoveMember(member.user._id)}
                          className="p-1.5 text-secondary hover:text-error hover:bg-error/10 rounded-md transition-colors"
                          title="Remove Member"
                        >
                          <UserMinus size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}
    </motion.div>
  );
}
