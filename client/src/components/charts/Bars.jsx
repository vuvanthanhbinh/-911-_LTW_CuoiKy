import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function Bars({ data }) {
  return (
    <ResponsiveContainer width="100%" height={270}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
        <XAxis dataKey="label" fontSize={12} tickLine={false} /><YAxis allowDecimals={false} fontSize={12} width={32} />
        <Tooltip />
        <Bar dataKey="orders" name="Đơn hàng" fill="#6366f1" radius={[4, 4, 0, 0]} animationDuration={800} />
      </BarChart>
    </ResponsiveContainer>
  );
}
