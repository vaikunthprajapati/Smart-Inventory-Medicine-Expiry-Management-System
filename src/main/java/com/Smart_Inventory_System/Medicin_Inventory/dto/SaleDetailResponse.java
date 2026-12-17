package com.Smart_Inventory_System.Medicin_Inventory.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record SaleDetailResponse(
        String medicineName,
        String batchNumber,
        LocalDate expiryDate,
        int quantity,
        BigDecimal unitPrice,
        BigDecimal lineTotal) {
}
