import { LayoutDashboard, LineChart, Package, Settings as Cog, ShoppingCart, Tag, Users } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';

// [đường dẫn, khóa menu, icon, chỉ Admin?]
const NAV = [['/dashboard', 'Dashboard', LayoutDashboard], ['/products', 'Products', Package], ['/categories', 'Categories', Tag], ['/orders', 'Orders', ShoppingCart],
  ['/customers', 'Customers', Users], ['/analytics', 'Analytics', LineChart, true], ['/users', 'Users', Users, true], ['/settings', 'Settings', Cog, true]];

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth(); const st = useSettings();
  return (
    <aside className={`fixed inset-y-0 z-20 w-56 bg-slate-900 p-3 text-slate-200 transition-transform duration-200 md:static md:translate-x-0 ${open ? '' : '-translate-x-full'}`}>
      <p className="mb-4 px-2 text-lg font-bold text-white">{st.site_name}</p>
      <nav aria-label="Menu chính" className="space-y-1">
        {NAV.filter((n) => !n[3] || user.role === 'admin').map(([to, key, Icon]) => (
          <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${isActive ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}><Icon size={16} />{st.t(key)}</NavLink>))}
      </nav>
    </aside>
  );
}
