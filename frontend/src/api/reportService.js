import { request, USE_MOCKS } from './client';
import { mock } from '../mocks/db';
// ASSUMPTION: GET /api/reports/daily-sales?date=YYYY-MM-DD ->
// { date, totalAmount, totalItems, sales: [{ id, time, totalAmount, items: [{ medicineName, batchNumber, quantity, unitPrice }] }] }
export const getDailySales = (date) => (USE_MOCKS ? mock.getDailySales(date) : request('/api/reports/daily-sales', { params: { date } }));
