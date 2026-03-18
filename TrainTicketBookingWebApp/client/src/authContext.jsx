import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

const AuthCtx = createContext();
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const refresh = async () => { try { setUser(await api.me()); } catch { setUser(null); } };
  useEffect(() => { refresh(); }, []);
  return <AuthCtx.Provider value={{ user, setUser, refresh }}>{children}</AuthCtx.Provider>;
}
