import { request, USE_MOCKS } from './client';
import { mock } from '../mocks/db';

const flattenMedicine = (medicine) => {
  const batches = medicine.batches?.length ? medicine.batches : [{
    id: null,
    batchNumber: '',
    quantity: medicine.availableQuantity ?? 0,
    expiryDate: null,
  }];
  return batches.map((batch) => ({
    id: medicine.id,
    batchId: batch.id,
    name: medicine.name,
    batchNumber: batch.batchNumber,
    quantity: batch.quantity,
    expiryDate: batch.expiryDate,
    price: Number(medicine.sellingPrice ?? 0),
  }));
};

const toBackendMedicine = (medicine) => ({
  name: medicine.name,
  manufacturer: medicine.manufacturer || '',
  category: medicine.category || '',
  sellingPrice: Number(medicine.price),
  reorderLevel: medicine.reorderLevel ?? 0,
  batchNumber: medicine.batchNumber,
  quantity: Number(medicine.quantity),
  expiryDate: medicine.expiryDate,
});

export const getMedicines = async () => {
  if (USE_MOCKS) return mock.getMedicines();
  const medicines = await request('/api/medicines');
  return medicines.flatMap(flattenMedicine);
};

export const createMedicine = (medicine) =>
  USE_MOCKS ? mock.createMedicine(medicine) :
    request('/api/medicines', { method: 'POST', body: toBackendMedicine(medicine) });

export const updateMedicine = (id, medicine) =>
  USE_MOCKS ? mock.updateMedicine(id, medicine) :
    request(`/api/medicines/${id}`, { method: 'PUT', body: toBackendMedicine(medicine) });

export const getLowStock = async () => {
  if (USE_MOCKS) return mock.getLowStock();
  const medicines = await request('/api/medicines/low-stock');
  return medicines.flatMap(flattenMedicine);
};

export const getExpiring = async () => {
  if (USE_MOCKS) return mock.getExpiring();
  const batches = await request('/api/medicines/expiring');
  return batches.map((batch) => ({
    id: batch.id,
    name: batch.medicineName,
    batchNumber: batch.batchNumber,
    quantity: batch.quantity,
    expiryDate: batch.expiryDate,
  }));
};
