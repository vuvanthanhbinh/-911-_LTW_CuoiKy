import { useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext.jsx';
import useClickOutside from '../hooks/useClickOutside.js';
import useFetch from '../hooks/useFetch.js';

// Chuông thông báo thật: sản phẩm sắp hết hàng + đơn chờ xử lý (GET /api/alerts, tải lại mỗi lần mở)
export default function BellMenu() {
  const [open, setOpen] = useState(false); const [n, setN] = useState(0); const ref = useRef(null);
  const { prefs } = useSettings(); const nav = useNavigate();
  const { data } = useFetch('/alerts', { n });
  useClickOutside([ref], () => setOpen(false));
  const low = prefs.low ? data?.lowStock || [] : []; const pending = prefs.pending ? data?.pending || 0 : 0;
  const count = low.length + (pending ? 1 : 0);
  return (
    <div className="relative" ref={ref}>
      <button aria-label="Thông báo" aria-expanded={open} onClick={() => { setOpen(!open); if (!open) setN((x) => x + 1); }} className="relative"><Bell size={18} />{count > 0 && <b className="absolute -right-2 -top-2 rounded-full bg-red-500 px-1 text-[10px] text-white">{count}</b>}</button>
      {open && (
        <div className="page card absolute right-0 z-30 mt-2 w-72 space-y-1 text-sm shadow-lg">
          {count === 0 && <p>Không có thông báo</p>}
          {pending > 0 && <button className="block text-left text-blue-600" onClick={() => { setOpen(false); nav('/orders'); }}>{pending} đơn đang chờ xử lý</button>}
          {low.map((p) => <button key={p.id} className="block text-left" onClick={() => { setOpen(false); nav(`/products/${p.id}`); }}>⚠ {p.name}: còn {p.stock}</button>)}
        </div>)}
    </div>
  );
}
