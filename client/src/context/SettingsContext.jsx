import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api.js';
import { fmt } from '../lib/format.js';

const DICT = {
  vi: { Dashboard: 'Tổng quan', Products: 'Sản phẩm', Categories: 'Danh mục', Orders: 'Đơn hàng', Customers: 'Khách hàng', Analytics: 'Phân tích', Users: 'Người dùng', Settings: 'Cài đặt', Search: 'Tìm sản phẩm…' },
  en: { Dashboard: 'Dashboard', Products: 'Products', Categories: 'Categories', Orders: 'Orders', Customers: 'Customers', Analytics: 'Analytics', Users: 'Users', Settings: 'Settings', Search: 'Search products…' },
};
const DEFAULTS = { site_name: 'AdminPanel', language: 'vi', currency: 'VND' };
const Ctx = createContext(null);
export const useSettings = () => useContext(Ctx);
const readPrefs = () => { try { return { low: true, pending: true, ...JSON.parse(localStorage.getItem('prefs') || '{}') }; } catch { return { low: true, pending: true }; } };

export function SettingsProvider({ children }) {
  const [s, setS] = useState(DEFAULTS);
  const [dark, setDark] = useState(() => { try { return localStorage.getItem('theme') === 'dark'; } catch { return false; } });
  const [prefs, setPrefs] = useState(readPrefs);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* bỏ qua */ }
  }, [dark]);
  useEffect(() => { try { localStorage.setItem('prefs', JSON.stringify(prefs)); } catch { /* bỏ qua */ } }, [prefs]);
  const apply = useCallback((v) => { fmt.lang = v.language; fmt.cur = v.currency; setS(v); }, []);
  const load = useCallback(() => api.get('/settings').then((r) => apply({ ...DEFAULTS, ...r.data })).catch(() => {}), [apply]);
  const save = useCallback(async (v) => { await api.put('/settings', v); apply({ ...s, ...v }); }, [apply, s]);
  const t = useCallback((k) => DICT[s.language]?.[k] ?? k, [s.language]);
  const value = useMemo(() => ({ ...s, dark, setDark, prefs, setPrefs, load, save, t }), [s, dark, prefs, load, save, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
