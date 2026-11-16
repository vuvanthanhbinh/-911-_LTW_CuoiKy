import { useState } from 'react';
import { LogOut, Menu, Moon, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { ROLE } from '../lib/labels.js';
import BellMenu from './BellMenu.jsx';
import SearchBox from './SearchBox.jsx';

export default function Header({ onMenu }) {
  const { user, logout } = useAuth(); const st = useSettings(); const nav = useNavigate(); const [s, setS] = useState('');
  return (
    <header className="flex items-center gap-3 bg-white px-4 py-3 shadow-sm transition-colors dark:bg-slate-800">
      <button className="md:hidden" aria-label="Mở menu" onClick={onMenu}><Menu /></button>
      <SearchBox className="w-44 md:w-72" value={s} onChange={setS} placeholder={st.t('Search')}
        onSubmit={(v) => nav(`/products?q=${encodeURIComponent(v)}`)} onPick={(p) => { setS(''); nav(`/products/${p.id}`); }} />
      <span className="ml-auto" />
      <BellMenu />
      <button onClick={() => st.setDark(!st.dark)} aria-label="Đổi giao diện sáng/tối">{st.dark ? <Sun size={18} /> : <Moon size={18} />}</button>
      <span className="hidden text-sm sm:inline">{user.name} ({ROLE[user.role]})</span>
      <button onClick={logout} aria-label="Đăng xuất"><LogOut size={18} /></button>
    </header>
  );
}
