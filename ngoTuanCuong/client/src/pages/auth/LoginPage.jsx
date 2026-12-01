import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Field, { inputCls } from '../../components/Field.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api, { errMsg } from '../../lib/api.js';

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export default function LoginPage() {
  const { user, setUser } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' }); const [e, setE] = useState({}); const [err, setErr] = useState('');
  if (user) return <Navigate to="/dashboard" replace />;
  const submit = async (ev) => {
    ev.preventDefault(); setErr('');
    const v = {}; if (!EMAIL.test(f.email)) v.email = 'Email không hợp lệ'; if (!f.password) v.password = 'Nhập mật khẩu';
    setE(v); if (Object.keys(v).length) return;
    try { setUser((await api.post('/auth/login', f)).data); nav('/dashboard'); } catch (x) { setErr(errMsg(x)); }
  };
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className="page card w-full max-w-sm space-y-3" noValidate>
        <h1 className="text-xl font-bold text-blue-600">AdminPanel</h1>
        <Field label="Email" error={e.email}><input autoFocus className={inputCls} value={f.email} onChange={(x) => setF({ ...f, email: x.target.value })} /></Field>
        <Field label="Mật khẩu" error={e.password}><input type="password" className={inputCls} value={f.password} onChange={(x) => setF({ ...f, password: x.target.value })} /></Field>
        {err && <p role="alert" className="text-sm text-red-500">{err}</p>}
        <button className="w-full rounded bg-blue-600 p-2 text-white transition-colors hover:bg-blue-700">Đăng nhập</button>
        <p className="text-center text-sm"><Link className="text-blue-600" to="/register">Đăng ký</Link> · <Link className="text-blue-600" to="/catalog">Xem cửa hàng</Link></p>
      </form>
    </main>
  );
}
