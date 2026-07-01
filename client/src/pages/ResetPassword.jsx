import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { api, errorMessage } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { Button } from '../components/Button.jsx';

export function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const toast = useToast();
  const navigate = useNavigate();

  const resetMutation = useMutation({
    mutationFn: (data) => api.post('/auth/reset-password', data),
    onSuccess: () => {
      toast.notify('Password has been reset successfully', 'success');
      navigate('/login');
    },
    onError: (err) => {
      toast.notify(errorMessage(err), 'error');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!token) {
      toast.notify('Missing reset token', 'error');
      return;
    }
    if (password !== confirmPassword) {
      toast.notify('Passwords do not match', 'error');
      return;
    }
    if (password.length < 8) {
      toast.notify('Password must be at least 8 characters', 'error');
      return;
    }
    resetMutation.mutate({ token, password });
  };

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-base p-4">
        <div className="text-center">
          <h2 className="text-xl font-bold text-primary mb-2">Invalid Reset Link</h2>
          <p className="text-secondary mb-4">No reset token found in the URL.</p>
          <Link to="/forgot-password"><Button>Request New Link</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-base p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
            <ShieldCheck className="text-accent" size={28} />
          </div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">Create New Password</h1>
          <p className="mt-2 text-sm text-secondary">
            Enter your new secure password below.
          </p>
        </div>

        <div className="rounded-xl border border-line bg-panel p-6 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-secondary" size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="field pl-9 pr-10 h-11"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-secondary hover:text-primary transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="label">Confirm New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-secondary" size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="field pl-9 pr-10 h-11"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-11 shadow-glow" 
              disabled={!password || !confirmPassword || resetMutation.isPending}
            >
              {resetMutation.isPending ? 'Resetting...' : 'Reset Password'} 
              {!resetMutation.isPending && <ArrowRight size={16} className="ml-2" />}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
