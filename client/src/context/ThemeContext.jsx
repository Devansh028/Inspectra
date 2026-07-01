import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext.jsx';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const { user } = useAuth();
  
  // Local state for fast UI updates, defaults to localStorage or system
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem('inspectra-theme') || 'system';
  });

  useEffect(() => {
    // If user has preferences, override local storage
    if (user?.preferences?.theme) {
      setThemeState(user.preferences.theme);
      localStorage.setItem('inspectra-theme', user.preferences.theme);
    }
  }, [user?.preferences?.theme]);

  useEffect(() => {
    const root = document.documentElement;
    const isLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    
    // Cleanup previous classes
    root.classList.remove('theme-light', 'theme-dark');

    if (theme === 'light') {
      root.classList.add('theme-light');
    } else if (theme === 'dark') {
      root.classList.add('theme-dark');
    } else if (theme === 'system') {
      if (isLight) root.classList.add('theme-light');
      else root.classList.add('theme-dark');
    }
    
    // Save locally
    localStorage.setItem('inspectra-theme', theme);
  }, [theme]);

  // Listener for system theme changes if using system theme
  useEffect(() => {
    if (theme !== 'system') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    const handleChange = (e) => {
      const root = document.documentElement;
      if (e.matches) {
        root.classList.add('theme-light');
        root.classList.remove('theme-dark');
      } else {
        root.classList.add('theme-dark');
        root.classList.remove('theme-light');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  // Temporary function to switch themes until API is hooked up completely
  const setTheme = (newTheme) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
