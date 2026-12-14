import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/api.js';

const AuthContext = createContext(null);
const STORAGE_KEY = 'campusfix.session';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(session?.token));

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      if (!session?.token) {
        setLoading(false);
        return;
      }
      try {
        const data = await apiRequest('/auth/me', { token: session.token });
        if (active) {
          const nextSession = { token: session.token, user: data.user };
          setSession(nextSession);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
        }
      } catch {
        if (active) {
          setSession(null);
          localStorage.removeItem(STORAGE_KEY);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    restoreSession();
    return () => { active = false; };
    // Session restoration runs once when the provider mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function authenticate(path, values) {
    const data = await apiRequest(path, {
      method: 'POST',
      body: JSON.stringify(values),
    });
    const nextSession = { token: data.token, user: data.user };
    setSession(nextSession);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    return data.user;
  }

  function logout() {
    setSession(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  const value = useMemo(() => ({
    user: session?.user || null,
    token: session?.token || null,
    loading,
    login: (values) => authenticate('/auth/login', values),
    register: (values) => authenticate('/auth/register', values),
    logout,
    request: (path, options) => apiRequest(path, { ...options, token: session?.token }),
  }), [session, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
