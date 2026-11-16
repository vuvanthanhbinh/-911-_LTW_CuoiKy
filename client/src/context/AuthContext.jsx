import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = đang kiểm tra phiên
  useEffect(() => { api.get('/auth/me').then((r) => setUser(r.data)).catch(() => setUser(null)); }, []);
  useEffect(() => { // 401 ở bất kỳ API nào => về trang đăng nhập
    const id = api.interceptors.response.use((r) => r, (e) => {
      if (e.response?.status === 401 && !e.config.url.includes('/auth/')) setUser(null);
      return Promise.reject(e);
    });
    return () => api.interceptors.response.eject(id);
  }, []);
  const value = useMemo(() => ({ user, setUser, logout: async () => { await api.post('/auth/logout'); setUser(null); } }), [user]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
