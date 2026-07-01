import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('inspectra.accessToken')));

  useEffect(() => {
    if (!localStorage.getItem('inspectra.accessToken')) return;
    api.get('/auth/me')
      .then((res) => setUser(res.data.data.user))
      .catch(() => localStorage.removeItem('inspectra.accessToken'))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    login: async (payload) => {
      const { data } = await api.post('/auth/login', payload);
      localStorage.setItem('inspectra.accessToken', data.data.accessToken);
      setUser(data.data.user);
      return data.data.user;
    },
    register: async (payload) => {
      const { data } = await api.post('/auth/register', payload);
      localStorage.setItem('inspectra.accessToken', data.data.accessToken);
      setUser(data.data.user);
      return data.data.user;
    },
    updateUser: (nextUser) => setUser(nextUser),
    logout: async () => {
      try {
        await api.post('/auth/logout');
      } catch (err) {
        console.error('Logout error', err);
      } finally {
        localStorage.removeItem('inspectra.accessToken');
        setUser(null);
      }
    }
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
