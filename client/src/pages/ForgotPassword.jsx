import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Mail, ArrowRight } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { api, errorMessage } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { Button } from '../components/Button.jsx';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const toast = useToast();

  const resetMutation = useMutation({
    mutationFn: (emailPayload) => api.post('/auth/forgot-password', emailPayload),
    onSuccess: () => {
      setSubmitted(true);
      toast.notify('Password reset email sent', 'success');
    },
    onError: (err) => {
      toast.notify(errorMessage(err), 'error');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) resetMutation.mutate({ email });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-base p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
            <ShieldCheck className="text-accent" size={28} />
          </div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">Reset Password</h1>
          <p className="mt-2 text-sm text-secondary">
            Enter your email to receive a password reset link.
          </p>
        </div>

        <div className="rounded-xl border border-line bg-panel p-6 shadow-2xl">
          {submitted ? (
            <div className="text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success">
                <Mail size={24} />
              </div>
              <h3 className="text-lg font-semibold text-primary">Check your email</h3>
              <p className="text-sm text-secondary">
                We've sent a password reset link to <strong>{email}</strong>.
              </p>
              <Link to="/login" className="block w-full">
                <Button variant="outline" className="w-full mt-4">Return to Login</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-secondary" size={16} />
                  <input
                    type="email"
                    className="field pl-9 h-11"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <Button 
                type="submit" 
                className="w-full h-11 shadow-glow" 
                disabled={!email || resetMutation.isPending}
              >
                {resetMutation.isPending ? 'Sending...' : 'Send Reset Link'} 
                {!resetMutation.isPending && <ArrowRight size={16} className="ml-2" />}
              </Button>
            </form>
          )}
        </div>
        
        {!submitted && (
          <p className="mt-6 text-center text-sm text-secondary">
            Remember your password? <Link to="/login" className="text-accent hover:underline font-medium">Log in</Link>
          </p>
        )}
      </div>
    </div>
  );
}
