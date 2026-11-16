import { useMemo, useState } from 'react';
import Bars from '../../components/charts/Bars.jsx';
import Donut from '../../components/charts/Donut.jsx';
import RevenueChart from '../../components/charts/RevenueChart.jsx';
import KpiCard from '../../components/KpiCard.jsx';
import Loading from '../../components/Loading.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Range from '../../components/Range.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import { money } from '../../lib/format.js';
import { STATUS } from '../../lib/labels.js';

export default function AnalyticsPage() {
  const { t } = useSettings(); const [months, setMonths] = useState(12);
  const { data, error } = useFetch('/stats', { months });
  const byStatus = useMemo(() => data?.byStatus.map((d) => ({ ...d, name: STATUS[d.name] || d.name })) || [], [data]);
  if (!data) return <Loading error={error} />;
  const k = data.kpi;
  return (
    <div className="space-y-4">
      <PageHeader title={t('Analytics')}><Range value={months} onChange={setMonths} /></PageHeader>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Doanh thu" value={money(k.revenue)} /><KpiCard label="Đơn hàng" value={k.orders} /><KpiCard label="Khách hàng" value={k.customers} /><KpiCard label="Sản phẩm" value={k.products} />
      </div>
      <section className="card"><h2 className="mb-2 font-semibold">Doanh thu theo thời gian</h2><RevenueChart data={data.series} /></section>
      <div className="grid gap-4 md:grid-cols-3">
        <section className="card"><h2 className="font-semibold">Doanh thu theo danh mục</h2><Donut data={data.byCategory} asMoney /></section>
        <section className="card"><h2 className="font-semibold">Số đơn theo tháng</h2><Bars data={data.series} /></section>
        <section className="card"><h2 className="font-semibold">Trạng thái đơn hàng</h2><Donut data={byStatus} /></section>
      </div>
    </div>
  );
}
