import { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext.jsx';
import Header from './Header.jsx';
import Loading from './Loading.jsx';
import Sidebar from './Sidebar.jsx';

export default function Layout() {
  const st = useSettings(); const { pathname } = useLocation(); const [open, setOpen] = useState(false);
  useEffect(() => { st.load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex min-h-screen">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      {open && <div className="fixed inset-0 z-10 bg-black/30 md:hidden" onClick={() => setOpen(false)} />}
      <div className="min-w-0 flex-1">
        <Header onMenu={() => setOpen((o) => !o)} />
        <main className="p-4">
          <div key={`${pathname}|${st.language}|${st.currency}`} className="page"><Suspense fallback={<Loading />}><Outlet /></Suspense></div>
        </main>
      </div>
    </div>
  );
}
