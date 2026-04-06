import { createContext, useContext, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

function normalizeUser(user) {
  if (!user) return null;
  const normalizedRole = String(user.role || '')
    .toLowerCase()
    .replace(/\s+/g, '_');
  const roleMap = {
    hall_owner: 'owner',
    venue_owner: 'owner'
  };
  return {
    ...user,
    role: roleMap[normalizedRole] || normalizedRole
  };
}

function safeGetStoredUser() {
  const raw = localStorage.getItem('fh_user');
  if (!raw) return null;
  try {
    return normalizeUser(JSON.parse(raw));
  } catch {
    localStorage.removeItem('fh_user');
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('fh_token'));
  const [user, setUser] = useState(() => safeGetStoredUser());

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const nextToken = response.data.token;
    const nextUser = normalizeUser(response.data.user);

    localStorage.setItem('fh_token', nextToken);
    localStorage.setItem('fh_user', JSON.stringify(nextUser));

    setToken(nextToken);
    setUser(nextUser);
    return nextUser;
  };

  const logout = () => {
    localStorage.removeItem('fh_token');
    localStorage.removeItem('fh_user');
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      login,
      logout
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
