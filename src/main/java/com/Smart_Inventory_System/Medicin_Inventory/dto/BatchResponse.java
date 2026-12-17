package com.Smart_Inventory_System.Medicin_Inventory.dto;

import java.time.LocalDate;

public record BatchResponse(
        Long id,
        String medicineName,
        String batchNumber,
        int quantity,
        LocalDate expiryDate,
        boolean expired) {
}
