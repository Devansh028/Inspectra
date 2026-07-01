import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Shield } from 'lucide-react';
import { useState } from 'react';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { Button } from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../services/api.js';

export function Register() {
  const auth = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      await auth.register({
        name: form.get('name'),
        email: form.get('email'),
        password: form.get('password'),
        role: form.get('role')
      });
      navigate('/');
    } catch (error) {
      toast.notify(errorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-accent/10 text-accent mb-4 border border-accent/20">
          <Shield size={24} />
        </div>
        <h2 className="text-2xl font-bold text-primary mb-2">Create an account</h2>
        <p className="text-sm text-secondary">Set up your enterprise security analyst profile.</p>
      </div>
      
      <form className="space-y-4" onSubmit={submit}>
        <div className="space-y-1">
          <label className="label">Full Name</label>
          <input 
            className="field w-full h-11" 
            name="name" 
            placeholder="John Doe"
            required 
            autoComplete="name"
          />
        </div>
        
        <div className="space-y-1">
          <label className="label">Work Email</label>
          <input 
            className="field w-full h-11" 
            name="email" 
            type="email" 
            placeholder="name@company.com"
            required 
            autoComplete="email"
          />
        </div>
        
        <div className="space-y-1">
          <label className="label">Password</label>
          <input 
            className="field w-full h-11" 
            name="password" 
            type="password" 
            placeholder="••••••••"
            minLength="8" 
            required 
            autoComplete="new-password"
          />
          <p className="text-[10px] text-secondary">Must be at least 8 characters.</p>
        </div>
        
        <div className="space-y-1">
          <label className="label">System Role</label>
          <select className="field w-full h-11 font-medium" name="role" defaultValue="analyst">
            <option value="analyst">Security Analyst</option>
            <option value="admin">Administrator</option>
            <option value="viewer">Read-only Viewer</option>
          </select>
        </div>
        
        <Button className="w-full h-11 shadow-glow mt-6" type="submit" disabled={loading}>
          {loading ? (
             <span className="flex items-center justify-center gap-2"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating account...</span>
          ) : (
             <><UserPlus size={18} /> Create Account</>
          )}
        </Button>
      </form>
      
      <p className="mt-8 text-center text-sm text-secondary">
        Already have an account? <Link className="text-accent font-semibold hover:underline" to="/login">Sign in instead</Link>
      </p>
    </AuthLayout>
  );
}
