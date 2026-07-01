import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export function KeyboardShortcuts({ onCommandPalette, onGlobalSearch }) {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Allow shortcuts even in inputs if they use modifier keys that aren't text entry
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || e.target.isContentEditable) {
        if (!e.ctrlKey && !e.metaKey) return;
      }

      // Ctrl + Shift + P (Command Palette)
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        onCommandPalette?.();
      }
      
      // Ctrl + K (Global Search)
      if (e.ctrlKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onGlobalSearch?.();
      }

      // Ctrl + N (New Project/Workspace based on shift)
      if (e.ctrlKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        if (e.shiftKey) {
          navigate('/projects?new=true'); // Or wherever new project goes
        } else {
          // New workspace
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, location, onCommandPalette]);

  return null;
}
