package com.Smart_Inventory_System.Medicin_Inventory.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MedicineRequest(
        String name,
        String manufacturer,
        String category,
        BigDecimal sellingPrice,
        Integer reorderLevel,
        String batchNumber,
        Integer quantity,
        LocalDate expiryDate) {
}
