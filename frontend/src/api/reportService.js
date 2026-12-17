import { request, USE_MOCKS } from './client';
import { mock } from '../mocks/db';

export const getDailySales = async (date) => {
  if (USE_MOCKS) return mock.getDailySales(date);
  const report = await request('/api/reports/daily-sales', { params: { date } });
  const sales = (report.sales || []).map((sale) => {
    const saleDate = sale.saleDateTime ? new Date(sale.saleDateTime) : null;
    return {
      id: sale.id,
      saleDate: saleDate ? saleDate.toISOString().slice(0, 10) : report.date,
      time: saleDate ? saleDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : '',
      totalAmount: Number(sale.totalAmount ?? 0),
      items: (sale.items || []).map((item) => ({
        medicineName: item.medicineName,
        batchNumber: item.batchNumber,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice ?? 0),
      })),
    };
  });
  return {
    date: report.date,
    totalAmount: Number(report.totalSales ?? 0),
    totalItems: sales.reduce((count, sale) => count + sale.items.reduce((items, item) => items + item.quantity, 0), 0),
    sales,
  };
};
