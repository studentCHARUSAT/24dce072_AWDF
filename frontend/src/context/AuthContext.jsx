import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const STORAGE_KEY = 'medislot-auth';

function getInitialAuth() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved?.token && saved?.user) {
      return { user: saved.user, token: saved.token, role: saved.user.role };
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return { user: null, token: null, role: null };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getInitialAuth);

  function login(user, token) {
    const nextAuth = { user, token, role: user.role };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, token }));
    setAuth(nextAuth);
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setAuth({ user: null, token: null, role: null });
  }

  const value = useMemo(() => ({ ...auth, login, logout }), [auth]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }
  return context;
}
