package com.Smart_Inventory_System.Medicin_Inventory.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.Smart_Inventory_System.Medicin_Inventory.dto.BatchRequest;
import com.Smart_Inventory_System.Medicin_Inventory.dto.BatchResponse;
import com.Smart_Inventory_System.Medicin_Inventory.dto.MedicineRequest;
import com.Smart_Inventory_System.Medicin_Inventory.dto.MedicineResponse;
import com.Smart_Inventory_System.Medicin_Inventory.entity.Batch;
import com.Smart_Inventory_System.Medicin_Inventory.entity.Medicine;
import com.Smart_Inventory_System.Medicin_Inventory.repository.BatchRepository;
import com.Smart_Inventory_System.Medicin_Inventory.repository.MedicineRepository;

@Service
public class MedicineService {

    private final MedicineRepository medicineRepository;
    private final BatchRepository batchRepository;

    public MedicineService(MedicineRepository medicineRepository, BatchRepository batchRepository) {
        this.medicineRepository = medicineRepository;
        this.batchRepository = batchRepository;
    }

    @Transactional
    public MedicineResponse create(MedicineRequest request) {
        validateMedicine(request);
        validateBatch(request.batchNumber(), request.quantity(), request.expiryDate());

        Medicine medicine = new Medicine(
                request.name().trim(),
                clean(request.manufacturer()),
                clean(request.category()),
                request.sellingPrice(),
                request.reorderLevel());
        medicine = medicineRepository.save(medicine);
        batchRepository.save(new Batch(
                request.batchNumber().trim(),
                request.quantity(),
                request.expiryDate(),
                medicine));
        return toResponse(medicine);
    }

    @Transactional(readOnly = true)
    public List<MedicineResponse> getAll() {
        List<MedicineResponse> responses = new ArrayList<>();
        for (Medicine medicine : medicineRepository.findAll()) {
            responses.add(toResponse(medicine));
        }
        return responses;
    }

    @Transactional(readOnly = true)
    public MedicineResponse getById(Long id) {
        return toResponse(findMedicine(id));
    }

    @Transactional
    public MedicineResponse update(Long id, MedicineRequest request) {
        validateMedicine(request);
        Medicine medicine = findMedicine(id);
        medicine.setName(request.name().trim());
        medicine.setManufacturer(clean(request.manufacturer()));
        medicine.setCategory(clean(request.category()));
        medicine.setSellingPrice(request.sellingPrice());
        medicine.setReorderLevel(request.reorderLevel());
        medicineRepository.save(medicine);

        if (request.batchNumber() != null && request.quantity() != null && request.expiryDate() != null) {
            List<Batch> batches = batchRepository.findByMedicine_IdOrderByExpiryDateAscIdAsc(id);
            if (batches.isEmpty()) {
                batchRepository.save(new Batch(
                        request.batchNumber().trim(),
                        request.quantity(),
                        request.expiryDate(),
                        medicine));
            } else {
                Batch batch = batches.get(0);
                batch.setBatchNumber(request.batchNumber().trim());
                batch.setQuantity(request.quantity());
                batch.setExpiryDate(request.expiryDate());
                batchRepository.save(batch);
            }
        }
        return toResponse(medicine);
    }

    @Transactional
    public BatchResponse addBatch(Long medicineId, BatchRequest request) {
        validateBatch(request.batchNumber(), request.quantity(), request.expiryDate());
        Medicine medicine = findMedicine(medicineId);
        Batch batch = batchRepository.save(new Batch(
                request.batchNumber().trim(),
                request.quantity(),
                request.expiryDate(),
                medicine));
        return toBatchResponse(batch);
    }

    @Transactional(readOnly = true)
    public List<MedicineResponse> getLowStock() {
        List<MedicineResponse> lowStock = new ArrayList<>();
        for (Medicine medicine : medicineRepository.findAll()) {
            MedicineResponse response = toResponse(medicine);
            if (response.availableQuantity() <= medicine.getReorderLevel()) {
                lowStock.add(response);
            }
        }
        return lowStock;
    }

    @Transactional(readOnly = true)
    public List<BatchResponse> getExpiring(int days) {
        if (days < 0 || days > 365) {
            throw new IllegalArgumentException("Expiry window must be between 0 and 365 days.");
        }

        LocalDate today = LocalDate.now();
        LocalDate lastDate = today.plusDays(days);
        List<BatchResponse> expiring = new ArrayList<>();
        for (Batch batch : batchRepository.findAllByOrderByExpiryDateAscIdAsc()) {
            if (batch.getQuantity() > 0
                    && !batch.getExpiryDate().isBefore(today)
                    && !batch.getExpiryDate().isAfter(lastDate)) {
                expiring.add(toBatchResponse(batch));
            }
        }
        return expiring;
    }

    Medicine findMedicine(Long id) {
        return medicineRepository.findById(id)
                .orElseThrow(() -> new java.util.NoSuchElementException("Medicine not found."));
    }

    List<Batch> getBatches(Long medicineId) {
        return batchRepository.findByMedicine_IdOrderByExpiryDateAscIdAsc(medicineId);
    }

    Batch saveBatch(Batch batch) {
        return batchRepository.save(batch);
    }

    private MedicineResponse toResponse(Medicine medicine) {
        List<BatchResponse> batchResponses = new ArrayList<>();
        int totalQuantity = 0;
        int availableQuantity = 0;
        LocalDate today = LocalDate.now();
        for (Batch batch : getBatches(medicine.getId())) {
            batchResponses.add(toBatchResponse(batch));
            totalQuantity += batch.getQuantity();
            if (!batch.getExpiryDate().isBefore(today)) {
                availableQuantity += batch.getQuantity();
            }
        }
        return new MedicineResponse(
                medicine.getId(),
                medicine.getName(),
                medicine.getManufacturer(),
                medicine.getCategory(),
                medicine.getSellingPrice(),
                medicine.getReorderLevel(),
                totalQuantity,
                availableQuantity,
                batchResponses);
    }

    private BatchResponse toBatchResponse(Batch batch) {
        return new BatchResponse(
                batch.getId(),
                batch.getMedicine().getName(),
                batch.getBatchNumber(),
                batch.getQuantity(),
                batch.getExpiryDate(),
                batch.getExpiryDate().isBefore(LocalDate.now()));
    }

    private void validateMedicine(MedicineRequest request) {
        if (request == null || request.name() == null || request.name().isBlank()) {
            throw new IllegalArgumentException("Medicine name is required.");
        }
        if (request.sellingPrice() == null || request.sellingPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Selling price must be greater than zero.");
        }
        if (request.reorderLevel() == null || request.reorderLevel() < 0) {
            throw new IllegalArgumentException("Reorder level cannot be negative.");
        }
    }

    private void validateBatch(String batchNumber, Integer quantity, LocalDate expiryDate) {
        if (batchNumber == null || batchNumber.isBlank()) {
            throw new IllegalArgumentException("Batch number is required.");
        }
        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException("Batch quantity must be greater than zero.");
        }
        if (expiryDate == null) {
            throw new IllegalArgumentException("Expiry date is required.");
        }
    }

    private String clean(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
