import { useState } from 'react';
import { getDailySales } from '../api/reportService';
import { useAsync } from '../hooks/useAsync';
import { Loading, ErrorState, Empty } from '../components/ui';
import { inr, todayISO } from '../utils/format';
export default function Reports() {
  const [date, setDate] = useState(todayISO());
  const { loading, error, data, reload } = useAsync(() => getDailySales(date), [date]);
  const exportCsv = () => {
    const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [['Sale ID', 'Time', 'Medicine', 'Batch', 'Quantity', 'Unit price', 'Line total']];
    data.sales.forEach((s) => s.items.forEach((i) => lines.push([s.id, s.time, i.medicineName, i.batchNumber, i.quantity, i.unitPrice, i.quantity * i.unitPrice])));
    const url = URL.createObjectURL(new Blob([lines.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = `daily-sales-${date}.csv`; a.click(); URL.revokeObjectURL(url);
  };
  return (
    <>
      <div className="page-head"><h1>Daily sales report</h1>
        <button className="btn" onClick={exportCsv} disabled={!data || !data.sales.length}>Export CSV</button></div>
      <label className="field inline">Date<input type="date" value={date} max={todayISO()} onChange={(e) => e.target.value && setDate(e.target.value)} /></label>
      {loading ? <Loading /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <>
          <div className="stats two"><div className="stat"><span>Total sales</span><b>{inr(data.totalAmount)}</b></div><div className="stat"><span>Units sold</span><b>{data.totalItems}</b></div></div>
          {data.sales.length === 0 ? <Empty>No sales recorded on this date.</Empty> : (
            <div className="tablewrap"><table>
              <thead><tr><th>Sale</th><th>Time</th><th>Items</th><th className="num">Amount</th></tr></thead>
              <tbody>{data.sales.map((s) => <tr key={s.id}><td className="mono">#{s.id}</td><td className="mono">{s.time}</td>
                <td>{s.items.map((i) => `${i.medicineName} × ${i.quantity}`).join(', ')}</td><td className="num mono">{inr(s.totalAmount)}</td></tr>)}</tbody>
            </table></div>)}
        </>)}
    </>
  );
}
