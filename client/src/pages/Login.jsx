import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useState } from 'react';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { Button } from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../services/api.js';

export function Login() {
  const auth = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      await auth.login({ email: form.get('email'), password: form.get('password') });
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
        <h2 className="text-2xl font-bold text-primary mb-2">Welcome back</h2>
        <p className="text-sm text-secondary">Sign in to continue testing and monitoring web targets.</p>
      </div>
      
      <form className="space-y-5" onSubmit={submit}>
        <div className="space-y-1">
          <label className="label">Email Address</label>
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
          <div className="flex items-center justify-between">
             <label className="label !mb-0">Password</label>
             <a href="#" className="text-xs text-accent hover:underline transition-all">Forgot password?</a>
          </div>
          <input 
            className="field w-full h-11" 
            name="password" 
            type="password" 
            placeholder="••••••••"
            minLength="8" 
            required 
            autoComplete="current-password"
          />
        </div>
        <Button className="w-full h-11 shadow-glow mt-6" type="submit" disabled={loading}>
          {loading ? (
             <span className="flex items-center justify-center gap-2"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Authenticating...</span>
          ) : (
             <><LogIn size={18} /> Sign In</>
          )}
        </Button>
      </form>
      
      <p className="mt-8 text-center text-sm text-secondary">
        New workspace? <Link className="text-accent font-semibold hover:underline" to="/register">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
