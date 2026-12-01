import { useState } from 'react';
import { Link } from 'react-router-dom';
import Field, { inputCls } from '../../components/Field.jsx';
import api, { errMsg } from '../../lib/api.js';

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export default function RegisterPage() {
  const [f, setF] = useState({ name: '', email: '', password: '' }); const [e, setE] = useState({}); const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  const submit = async (ev) => {
    ev.preventDefault(); setErr(''); setMsg('');
    const v = {};
    if (f.name.trim().length < 2) v.name = 'Tên quá ngắn';
    if (!EMAIL.test(f.email)) v.email = 'Email không hợp lệ';
    if (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) v.password = 'Tối thiểu 8 ký tự, gồm chữ và số';
    setE(v); if (Object.keys(v).length) return;
    try { setMsg((await api.post('/auth/register', f)).data.message); } catch (x) { setErr(errMsg(x)); }
  };
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className="page card w-full max-w-sm space-y-3" noValidate>
        <h1 className="text-xl font-bold text-blue-600">Đăng ký</h1>
        <Field label="Họ tên" error={e.name}><input className={inputCls} value={f.name} onChange={(x) => setF({ ...f, name: x.target.value })} /></Field>
        <Field label="Email" error={e.email}><input className={inputCls} value={f.email} onChange={(x) => setF({ ...f, email: x.target.value })} /></Field>
        <Field label="Mật khẩu" error={e.password}><input type="password" className={inputCls} value={f.password} onChange={(x) => setF({ ...f, password: x.target.value })} /></Field>
        {err && <p role="alert" className="text-sm text-red-500">{err}</p>}{msg && <p className="text-sm text-green-600">{msg}</p>}
        <button className="w-full rounded bg-blue-600 p-2 text-white hover:bg-blue-700">Tạo tài khoản</button>
        <p className="text-center text-sm"><Link className="text-blue-600" to="/login">Quay lại đăng nhập</Link></p>
      </form>
    </main>
  );
}
