import { useEffect, useState, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShieldCheck, CheckCircle, XCircle } from 'lucide-react';
import { api, errorMessage } from '../services/api.js';
import { Button } from '../components/Button.jsx';

export function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [error, setError] = useState(null);
  const effectRan = useRef(false);

  useEffect(() => {
    if (effectRan.current) return;
    effectRan.current = true;

    const verify = async () => {
      try {
        await api.get(`/auth/verify-email/${token}`);
        setStatus('success');
      } catch (err) {
        setStatus('error');
        setError(errorMessage(err));
      }
    };
    verify();
  }, [token]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-base p-4">
      <div className="w-full max-w-md text-center">
        <div className="mb-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-accent/10">
            <ShieldCheck className="text-accent" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">Email Verification</h1>
        </div>

        <div className="rounded-xl border border-line bg-panel p-8 shadow-2xl">
          {status === 'verifying' && (
            <div className="space-y-4">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
              <p className="text-secondary">Verifying your email address...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-4">
              <CheckCircle className="mx-auto text-success" size={48} />
              <h2 className="text-xl font-semibold text-primary">Verified!</h2>
              <p className="text-secondary">Your email address has been successfully verified.</p>
              <Link to="/login" className="block mt-6">
                <Button className="w-full">Continue to Login</Button>
              </Link>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-4">
              <XCircle className="mx-auto text-error" size={48} />
              <h2 className="text-xl font-semibold text-primary">Verification Failed</h2>
              <p className="text-secondary">{error || 'The verification link is invalid or has expired.'}</p>
              <Link to="/login" className="block mt-6">
                <Button variant="outline" className="w-full">Return to Login</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
