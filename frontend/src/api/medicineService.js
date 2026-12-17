import { request, USE_MOCKS } from './client';
import { mock } from '../mocks/db';
export const getMedicines = () => (USE_MOCKS ? mock.getMedicines() : request('/api/medicines'));
export const createMedicine = (m) => (USE_MOCKS ? mock.createMedicine(m) : request('/api/medicines', { method: 'POST', body: m }));
export const updateMedicine = (id, m) => (USE_MOCKS ? mock.updateMedicine(id, m) : request(`/api/medicines/${id}`, { method: 'PUT', body: m }));
export const getLowStock = () => (USE_MOCKS ? mock.getLowStock() : request('/api/medicines/low-stock'));
export const getExpiring = () => (USE_MOCKS ? mock.getExpiring() : request('/api/medicines/expiring'));
