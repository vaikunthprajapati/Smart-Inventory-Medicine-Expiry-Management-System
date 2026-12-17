import { Link } from 'react-router-dom';
import { getMedicines, getLowStock, getExpiring } from '../api/medicineService';
import { getDailySales } from '../api/reportService';
import { useAsync } from '../hooks/useAsync';
import { Loading, ErrorState, ExpiryBadge, Empty } from '../components/ui';
import { expiryState, inr, todayISO } from '../utils/format';
export default function Dashboard() {
  const { loading, error, data, reload } = useAsync(() => Promise.all([getMedicines(), getLowStock(), getExpiring(), getDailySales(todayISO())]), []);
  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const [meds, low, exp, today] = data;
  const expired = exp.filter((m) => expiryState(m.expiryDate) === 'expired');
  const soon = exp.filter((m) => expiryState(m.expiryDate) === 'soon');
  const stats = [['Medicines in stock', meds.length, ''], ['Low stock', low.length, low.length ? 'warn' : ''],
    ['Expiring soon', soon.length, soon.length ? 'warn' : ''], ['Expired', expired.length, expired.length ? 'bad' : ''],
    ["Today's sales", inr(today.totalAmount), '']];
  return (
    <>
      <div className="page-head"><h1>Dashboard</h1><Link className="btn primary" to="/sales/new">New sale</Link></div>
      <div className="stats">{stats.map(([l, v, c]) => <div key={l} className={`stat ${c}`}><span>{l}</span><b>{v}</b></div>)}</div>
      <div className="cols">
        <section className="panel"><h2>Low stock</h2>
          {low.length === 0 ? <Empty>Nothing is running low.</Empty> :
            <table><tbody>{low.slice(0, 6).map((m) => <tr key={m.id}><td>{m.name}<div className="sub mono">{m.batchNumber}</div></td><td className="num mono">{m.quantity} left</td></tr>)}</tbody></table>}
          <Link to="/alerts">See all alerts</Link></section>
        <section className="panel"><h2>Expiry watch</h2>
          {exp.length === 0 ? <Empty>No medicines near expiry.</Empty> :
            <table><tbody>{[...exp].sort((a, b) => a.expiryDate.localeCompare(b.expiryDate)).slice(0, 6).map((m) => <tr key={m.id}><td>{m.name}<div className="sub mono">{m.batchNumber}</div></td><td className="num"><ExpiryBadge date={m.expiryDate} /></td></tr>)}</tbody></table>}
          <Link to="/alerts?tab=expiring">See all alerts</Link></section>
      </div>
    </>
  );
}
