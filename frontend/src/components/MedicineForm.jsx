import { useState } from 'react';
import { createMedicine, updateMedicine } from '../api/medicineService';
import { useToast } from '../context/ToastContext';
export default function MedicineForm({ medicine, onDone }) {
  const toast = useToast();
  const [f, setF] = useState(medicine || { name: '', batchNumber: '', quantity: '', expiryDate: '', price: '' });
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const validate = () => {
    const e = {};
    if (!f.name.trim()) e.name = 'Enter the medicine name.';
    if (!f.batchNumber.trim()) e.batchNumber = 'Enter the batch number.';
    if (f.quantity === '' || !Number.isInteger(Number(f.quantity)) || Number(f.quantity) < 0) e.quantity = 'Quantity must be a whole number, 0 or more.';
    if (f.price === '' || Number(f.price) <= 0) e.price = 'Price must be greater than 0.';
    if (!f.expiryDate) e.expiryDate = 'Pick an expiry date.';
    return e;
  };
  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate(); setErrs(e);
    if (Object.keys(e).length) return;
    const body = { ...f, name: f.name.trim(), batchNumber: f.batchNumber.trim(), quantity: Number(f.quantity), price: Number(f.price) };
    setBusy(true);
    try {
      if (medicine) await updateMedicine(medicine.id, body); else await createMedicine(body);
      toast(medicine ? 'Medicine updated' : 'Medicine added');
      onDone();
    } catch (err) { toast(err.message, 'bad'); } finally { setBusy(false); }
  };
  const field = (k, label, type = 'text', extra = {}) => (
    <label className="field">{label}
      <input type={type} value={f[k]} onChange={set(k)} className={errs[k] ? 'invalid' : ''} {...extra} />
      {errs[k] && <span className="msg">{errs[k]}</span>}
    </label>
  );
  return (
    <form onSubmit={submit} noValidate>
      {field('name', 'Medicine name')}
      {field('batchNumber', 'Batch number', 'text', { className: errs.batchNumber ? 'invalid mono' : 'mono' })}
      <div className="row2">{field('quantity', 'Quantity', 'number', { min: 0 })}{field('price', 'Price per unit (₹)', 'number', { min: 0, step: '0.01' })}</div>
      {field('expiryDate', 'Expiry date', 'date')}
      <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : medicine ? 'Save changes' : 'Add medicine'}</button>
    </form>
  );
}
