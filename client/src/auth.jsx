import { createContext, useContext, useEffect, useState } from 'react';
import { api, token } from './api';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!token.get()) return setReady(true);
    api('/auth/me').then(setUser).catch(() => token.clear()).finally(() => setReady(true));
  }, []);
  const enter = ({ token: t, user }) => { token.set(t); setUser(user); };
  const logout = () => { token.clear(); setUser(null); };
  return <Ctx.Provider value={{ user, ready, enter, logout }}>{children}</Ctx.Provider>;
}
