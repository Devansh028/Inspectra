import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { Button } from './Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function SessionExpiredModal() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth(); // or similar, depending on AuthContext implementation

  useEffect(() => {
    const handleSessionExpired = () => {
      setIsOpen(true);
    };
    window.addEventListener('session-expired', handleSessionExpired);
    return () => window.removeEventListener('session-expired', handleSessionExpired);
  }, []);

  const handleLogin = () => {
    setIsOpen(false);
    navigate('/login');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-xl border border-line bg-panel p-6 shadow-2xl animate-fade-in-up">
        <div className="mb-4 flex items-center gap-3 text-error">
          <AlertTriangle size={28} />
          <h2 className="text-xl font-bold">Session Expired</h2>
        </div>
        <p className="mb-6 text-secondary text-sm">
          Your session has expired for security reasons. Please log in again to continue working.
        </p>
        <div className="flex justify-end">
          <Button onClick={handleLogin} className="w-full">Go to Login</Button>
        </div>
      </div>
    </div>
  );
}
