package com.Smart_Inventory_System.Medicin_Inventory.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.Smart_Inventory_System.Medicin_Inventory.dto.DailySalesReport;
import com.Smart_Inventory_System.Medicin_Inventory.dto.SaleDetailResponse;
import com.Smart_Inventory_System.Medicin_Inventory.dto.SaleLineRequest;
import com.Smart_Inventory_System.Medicin_Inventory.dto.SaleRequest;
import com.Smart_Inventory_System.Medicin_Inventory.dto.SaleResponse;
import com.Smart_Inventory_System.Medicin_Inventory.entity.Batch;
import com.Smart_Inventory_System.Medicin_Inventory.entity.Medicine;
import com.Smart_Inventory_System.Medicin_Inventory.entity.Sale;
import com.Smart_Inventory_System.Medicin_Inventory.entity.SaleDetail;
import com.Smart_Inventory_System.Medicin_Inventory.repository.SaleDetailRepository;
import com.Smart_Inventory_System.Medicin_Inventory.repository.SaleRepository;

@Service
public class SalesService {

    private final MedicineService medicineService;
    private final SaleRepository saleRepository;
    private final SaleDetailRepository saleDetailRepository;

    public SalesService(
            MedicineService medicineService,
            SaleRepository saleRepository,
            SaleDetailRepository saleDetailRepository) {
        this.medicineService = medicineService;
        this.saleRepository = saleRepository;
        this.saleDetailRepository = saleDetailRepository;
    }

    @Transactional
    public SaleResponse create(SaleRequest request) {
        if (request == null || request.items() == null || request.items().isEmpty()) {
            throw new IllegalArgumentException("Add at least one item to the sale.");
        }

        Sale sale = saleRepository.save(new Sale(LocalDateTime.now(), BigDecimal.ZERO));
        BigDecimal total = BigDecimal.ZERO;

        for (SaleLineRequest item : request.items()) {
            if (item == null || item.medicineId() == null || item.quantity() == null || item.quantity() <= 0) {
                throw new IllegalArgumentException("Each sale item needs a medicine and a positive quantity.");
            }
            Medicine medicine = medicineService.findMedicine(item.medicineId());
            List<Batch> batches = medicineService.getBatches(medicine.getId());

            int available = 0;
            LocalDate today = LocalDate.now();
            for (Batch batch : batches) {
                if (!batch.getExpiryDate().isBefore(today)) {
                    available += batch.getQuantity();
                }
            }
            if (available < item.quantity()) {
                throw new IllegalArgumentException("Not enough unexpired stock for " + medicine.getName() + ".");
            }

            int remaining = item.quantity();
            for (Batch batch : batches) {
                if (batch.getExpiryDate().isBefore(today) || batch.getQuantity() == 0) {
                    continue;
                }
                int soldFromBatch = Math.min(remaining, batch.getQuantity());
                if (soldFromBatch > 0) {
                    batch.setQuantity(batch.getQuantity() - soldFromBatch);
                    medicineService.saveBatch(batch);

                    BigDecimal lineTotal = medicine.getSellingPrice()
                            .multiply(BigDecimal.valueOf(soldFromBatch));
                    saleDetailRepository.save(new SaleDetail(
                            sale,
                            batch,
                            soldFromBatch,
                            medicine.getSellingPrice(),
                            lineTotal));
                    total = total.add(lineTotal);
                    remaining -= soldFromBatch;
                }
                if (remaining == 0) {
                    break;
                }
            }
        }

        sale.setTotalAmount(total);
        return toResponse(saleRepository.save(sale));
    }

    @Transactional(readOnly = true)
    public List<SaleResponse> getAll() {
        List<SaleResponse> responses = new ArrayList<>();
        for (Sale sale : saleRepository.findAllByOrderBySaleDateTimeDesc()) {
            responses.add(toResponse(sale));
        }
        return responses;
    }

    @Transactional(readOnly = true)
    public DailySalesReport getDailyReport(LocalDate date) {
        LocalDateTime start = date.atStartOfDay();
        LocalDateTime end = date.plusDays(1).atStartOfDay();
        List<SaleResponse> sales = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;
        for (Sale sale : saleRepository
                .findBySaleDateTimeGreaterThanEqualAndSaleDateTimeLessThanOrderBySaleDateTimeDesc(start, end)) {
            SaleResponse response = toResponse(sale);
            sales.add(response);
            total = total.add(response.totalAmount());
        }
        return new DailySalesReport(date, sales.size(), total, sales);
    }

    private SaleResponse toResponse(Sale sale) {
        List<SaleDetailResponse> items = new ArrayList<>();
        for (SaleDetail detail : saleDetailRepository.findBySale_IdOrderByIdAsc(sale.getId())) {
            Batch batch = detail.getBatch();
            items.add(new SaleDetailResponse(
                    batch.getMedicine().getName(),
                    batch.getBatchNumber(),
                    batch.getExpiryDate(),
                    detail.getQuantity(),
                    detail.getUnitPrice(),
                    detail.getLineTotal()));
        }
        return new SaleResponse(sale.getId(), sale.getSaleDateTime(), sale.getTotalAmount(), items);
    }
}
