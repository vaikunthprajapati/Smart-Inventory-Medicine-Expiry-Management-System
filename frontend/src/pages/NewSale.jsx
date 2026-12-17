import { useState } from 'react';
import { getMedicines } from '../api/medicineService';
import { createSale } from '../api/saleService';
import { useAsync } from '../hooks/useAsync';
import { useToast } from '../context/ToastContext';
import { Loading, ErrorState, ExpiryBadge } from '../components/ui';
import { expiryState, inr } from '../utils/format';
export default function NewSale() {
  const toast = useToast();
  const { loading, error, data, reload } = useAsync(getMedicines, []);
  const [q, setQ] = useState(''); const [cart, setCart] = useState([]); const [busy, setBusy] = useState(false);
  const add = (m) => {
    if (expiryState(m.expiryDate) === 'expired') return toast(`${m.name} (batch ${m.batchNumber}) is expired and can't be sold.`, 'bad');
    if (m.quantity < 1) return toast(`${m.name} is out of stock.`, 'bad');
    const line = cart.find((c) => c.id === m.id);
    if (line) return setQty(m.id, line.qty + 1, m.quantity);
    setCart([...cart, { ...m, qty: 1 }]);
  };
  const setQty = (id, qty, max) => {
    if (qty > max) { toast(`Only ${max} in stock.`, 'bad'); qty = max; }
    setCart(cart.map((c) => (c.id === id ? { ...c, qty: Math.max(1, qty) } : c)));
  };
  const total = cart.reduce((a, c) => a + c.qty * c.price, 0);
  const checkout = async () => {
    setBusy(true);
    try {
      const s = await createSale(cart.map((c) => ({ medicineId: c.id, quantity: c.qty })));
      toast(`Sale recorded. Total ${inr(s.totalAmount ?? total)}`); setCart([]); reload();
    } catch (e) { toast(e.message, 'bad'); } finally { setBusy(false); }
  };
  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const t = q.trim().toLowerCase();
  const list = data.filter((m) => !t || m.name.toLowerCase().includes(t) || m.batchNumber.toLowerCase().includes(t));
  return (
    <>
      <div className="page-head"><h1>New sale</h1></div>
      <div className="sale">
        <section>
          <input type="search" placeholder="Search medicine or batch number" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search medicines" />
          <div className="tablewrap"><table><tbody>
            {list.length === 0 && <tr><td className="state">No medicine found.</td></tr>}
            {list.map((m) => { const ex = expiryState(m.expiryDate) === 'expired'; return (
              <tr key={m.id} className={ex ? 'row-bad' : ''}>
                <td>{m.name}<div className="sub mono">{m.batchNumber} · {m.quantity} in stock</div></td>
                <td><ExpiryBadge date={m.expiryDate} /></td><td className="num mono">{inr(m.price)}</td>
                <td className="num"><button className="btn" disabled={ex || m.quantity < 1} onClick={() => add(m)}>{ex ? 'Expired' : 'Add'}</button></td>
              </tr>); })}
          </tbody></table></div>
        </section>
        <aside className="panel cart"><h2>Current sale</h2>
          {cart.length === 0 ? <p className="sub">Add medicines from the list to start a sale.</p> : cart.map((c) => (
            <div className="line" key={c.id}>
              <div>{c.name}<div className="sub mono">{c.batchNumber}</div></div>
              <input type="number" min="1" max={c.quantity} value={c.qty} onChange={(e) => setQty(c.id, Number(e.target.value) || 1, c.quantity)} aria-label={`Quantity of ${c.name}`} />
              <span className="mono">{inr(c.qty * c.price)}</span>
              <button className="btn ghost" onClick={() => setCart(cart.filter((x) => x.id !== c.id))} aria-label={`Remove ${c.name}`}>Remove</button>
            </div>))}
          <div className="total"><span>Total</span><b className="mono">{inr(total)}</b></div>
          <button className="btn primary" disabled={!cart.length || busy} onClick={checkout}>{busy ? 'Recording…' : 'Record sale'}</button>
        </aside>
      </div>
    </>
  );
}
