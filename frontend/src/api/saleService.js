import { request, USE_MOCKS } from './client';
import { mock } from '../mocks/db';
// ASSUMPTION: body { items: [{ medicineId, quantity }] } -> { id, saleDate, totalAmount, items }
export const createSale = (items) => (USE_MOCKS ? mock.createSale(items) : request('/api/sales', { method: 'POST', body: { items } }));
