import { createContext, useContext, useEffect, useState } from 'react';
import { tokenStore } from '../api/client';
import * as auth from '../api/authService';
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [authed, setAuthed] = useState(!!tokenStore.get());
  useEffect(() => {
    const out = () => setAuthed(false);
    window.addEventListener('auth:expired', out);
    return () => window.removeEventListener('auth:expired', out);
  }, []);
  const login = async (u, p) => { const { token } = await auth.login(u, p); tokenStore.set(token); setAuthed(true); };
  const logout = () => { tokenStore.clear(); setAuthed(false); };
  return <Ctx.Provider value={{ authed, login, logout }}>{children}</Ctx.Provider>;
}
