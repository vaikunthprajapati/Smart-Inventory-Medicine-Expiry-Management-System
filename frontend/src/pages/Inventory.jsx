import { useMemo, useState } from 'react';
import { getMedicines, getLowStock } from '../api/medicineService';
import { useAsync } from '../hooks/useAsync';
import { Loading, ErrorState, Empty, ExpiryBadge, Drawer } from '../components/ui';
import MedicineForm from '../components/MedicineForm';
import { expiryState, fmtDate, inr } from '../utils/format';
const FILTERS = [['all', 'All'], ['low', 'Low stock'], ['soon', 'Expiring soon'], ['expired', 'Expired']];
export default function Inventory() {
  const { loading, error, data, reload } = useAsync(() => Promise.all([getMedicines(), getLowStock()]), []);
  const [q, setQ] = useState(''); const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState({ key: 'name', dir: 1 });
  const [editing, setEditing] = useState(null); // null | 'new' | medicine
  const rows = useMemo(() => {
    if (!data) return [];
    const lowIds = new Set(data[1].map((m) => m.id));
    let r = data[0].map((m) => ({ ...m, isLow: lowIds.has(m.id), state: expiryState(m.expiryDate) }));
    const t = q.trim().toLowerCase();
    if (t) r = r.filter((m) => m.name.toLowerCase().includes(t) || m.batchNumber.toLowerCase().includes(t));
    if (filter === 'low') r = r.filter((m) => m.isLow);
    if (filter === 'soon' || filter === 'expired') r = r.filter((m) => m.state === filter);
    return r.sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : a[sort.key] < b[sort.key] ? -1 : 0) * sort.dir);
  }, [data, q, filter, sort]);
  const th = (key, label, cls = '') => (
    <th className={cls} aria-sort={sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button className="sortbtn" onClick={() => setSort({ key, dir: sort.key === key ? -sort.dir : 1 })}>{label}{sort.key === key ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''}</button>
    </th>);
  return (
    <>
      <div className="page-head"><h1>Inventory</h1><button className="btn primary" onClick={() => setEditing('new')}>Add medicine</button></div>
      <div className="toolbar">
        <input type="search" placeholder="Search by name or batch number" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search medicines" />
        <div className="seg">{FILTERS.map(([k, l]) => <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>)}</div>
      </div>
      {loading ? <Loading /> : error ? <ErrorState message={error} onRetry={reload} /> : rows.length === 0 ? <Empty>No medicines match. Clear the search or add a new medicine.</Empty> : (
        <div className="tablewrap"><table>
          <thead><tr>{th('name', 'Medicine')}{th('batchNumber', 'Batch')}{th('quantity', 'Quantity', 'num')}{th('price', 'Price', 'num')}{th('expiryDate', 'Expiry')}<th></th></tr></thead>
          <tbody>{rows.map((m) => (
            <tr key={m.id} className={m.state === 'expired' ? 'row-bad' : ''}>
              <td>{m.name}</td><td className="mono">{m.batchNumber}</td>
              <td className="num mono">{m.quantity}{m.isLow && <span className="badge soon">Low</span>}</td>
              <td className="num mono">{inr(m.price)}</td>
              <td>{fmtDate(m.expiryDate)} <ExpiryBadge date={m.expiryDate} /></td>
              <td className="num"><button className="btn ghost" onClick={() => setEditing(m)}>Edit</button></td>
            </tr>))}</tbody>
        </table></div>)}
      {editing && <Drawer title={editing === 'new' ? 'Add medicine' : 'Edit medicine'} onClose={() => setEditing(null)}>
        <MedicineForm medicine={editing === 'new' ? null : editing} onDone={() => { setEditing(null); reload(); }} /></Drawer>}
    </>
  );
}
