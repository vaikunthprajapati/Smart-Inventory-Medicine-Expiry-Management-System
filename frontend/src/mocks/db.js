// DEMO DATA ONLY. Used when VITE_USE_MOCKS=true. Never ships to a real backend.
const iso = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const today = () => iso(0);
const delay = (v) => new Promise((r) => setTimeout(() => r(structuredClone(v)), 350));
const LOW = 20, WARN = 30;
let nextId = 13, nextSale = 1001;
let meds = [
  ['Paracetamol 500mg', 'PCM-2407', 140, 180, 1.8], ['Amoxicillin 250mg', 'AMX-1193', 12, 95, 7.5],
  ['Cetirizine 10mg', 'CTZ-0882', 64, 210, 2.2], ['Pantoprazole 40mg', 'PNT-3341', 18, 64, 6.9],
  ['Metformin 500mg', 'MTF-7720', 210, 300, 1.4], ['Azithromycin 500mg', 'AZT-5510', 9, 12, 21],
  ['ORS Powder', 'ORS-1204', 48, 22, 18], ['Ibuprofen 400mg', 'IBU-6682', 85, -6, 2.6],
  ['Cough Syrup 100ml', 'CGS-0937', 30, 14, 64], ['Vitamin D3 60k', 'VTD-4471', 55, 400, 28],
  ['Insulin Glargine', 'INS-9008', 6, 25, 540], ['Omeprazole 20mg', 'OMP-2216', 120, 520, 3.1],
].map((m, i) => ({ id: i + 1, name: m[0], batchNumber: m[1], quantity: m[2], expiryDate: iso(m[3]), price: m[4] }));
let sales = [];
const find = (id) => meds.find((m) => m.id === Number(id));
export const mock = {
  login: (u, p) => (u === 'admin' && p === 'admin123' ? delay({ token: 'mock-token' }) : Promise.reject(Object.assign(new Error('Wrong username or password. Demo login is admin / admin123.'), { status: 401 }))),
  getMedicines: () => delay(meds),
  createMedicine: (m) => { const x = { ...m, id: nextId++ }; meds.push(x); return delay(x); },
  updateMedicine: (id, m) => { Object.assign(find(id), m); return delay(find(id)); },
  getLowStock: () => delay(meds.filter((m) => m.quantity <= LOW)),
  getExpiring: () => delay(meds.filter((m) => m.expiryDate <= iso(WARN))),
  createSale: (items) => {
    for (const it of items) {
      const m = find(it.medicineId);
      if (m.expiryDate < today()) return Promise.reject(new Error(`${m.name} (batch ${m.batchNumber}) is expired and cannot be sold.`));
      if (m.quantity < it.quantity) return Promise.reject(new Error(`Only ${m.quantity} units of ${m.name} in stock.`));
    }
    const lines = items.map((it) => { const m = find(it.medicineId); m.quantity -= it.quantity;
      return { medicineName: m.name, batchNumber: m.batchNumber, quantity: it.quantity, unitPrice: m.price }; });
    const s = { id: nextSale++, saleDate: today(), time: new Date().toTimeString().slice(0, 5), items: lines,
      totalAmount: lines.reduce((a, l) => a + l.quantity * l.unitPrice, 0) };
    sales.push(s); return delay(s);
  },
  getDailySales: (date) => {
    const list = sales.filter((s) => s.saleDate === date);
    return delay({ date, totalAmount: list.reduce((a, s) => a + s.totalAmount, 0),
      totalItems: list.reduce((a, s) => a + s.items.reduce((b, l) => b + l.quantity, 0), 0), sales: list });
  },
};
