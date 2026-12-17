package com.Smart_Inventory_System.Medicin_Inventory.dto;

import java.math.BigDecimal;
import java.util.List;

public record MedicineResponse(
        Long id,
        String name,
        String manufacturer,
        String category,
        BigDecimal sellingPrice,
        int reorderLevel,
        int totalQuantity,
        int availableQuantity,
        List<BatchResponse> batches) {
}
