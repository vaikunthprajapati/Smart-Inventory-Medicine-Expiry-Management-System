import { useSearchParams } from 'react-router-dom';
import { getLowStock, getExpiring } from '../api/medicineService';
import { useAsync } from '../hooks/useAsync';
import { Loading, ErrorState, Empty, ExpiryBadge } from '../components/ui';
import { fmtDate } from '../utils/format';
export default function Alerts() {
  const [sp, setSp] = useSearchParams();
  const tab = sp.get('tab') === 'expiring' ? 'expiring' : 'low';
  const { loading, error, data, reload } = useAsync(() => Promise.all([getLowStock(), getExpiring()]), []);
  const rows = data ? (tab === 'low' ? data[0] : [...data[1]].sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))) : [];
  return (
    <>
      <div className="page-head"><h1>Alerts</h1></div>
      <div className="seg" role="tablist">
        <button role="tab" aria-selected={tab === 'low'} className={tab === 'low' ? 'on' : ''} onClick={() => setSp({})}>Low stock{data ? ` (${data[0].length})` : ''}</button>
        <button role="tab" aria-selected={tab === 'expiring'} className={tab === 'expiring' ? 'on' : ''} onClick={() => setSp({ tab: 'expiring' })}>Expiring{data ? ` (${data[1].length})` : ''}</button>
      </div>
      {loading ? <Loading /> : error ? <ErrorState message={error} onRetry={reload} /> : rows.length === 0 ? <Empty>{tab === 'low' ? 'No low-stock medicines right now.' : 'No medicines are near expiry.'}</Empty> : (
        <div className="tablewrap"><table>
          <thead><tr><th>Medicine</th><th>Batch</th><th className="num">Quantity</th><th>Expiry</th></tr></thead>
          <tbody>{rows.map((m) => <tr key={m.id}><td>{m.name}</td><td className="mono">{m.batchNumber}</td><td className="num mono">{m.quantity}</td><td>{fmtDate(m.expiryDate)} <ExpiryBadge date={m.expiryDate} /></td></tr>)}</tbody>
        </table></div>)}
    </>
  );
}
