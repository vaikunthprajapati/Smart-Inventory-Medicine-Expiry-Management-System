package com.Smart_Inventory_System.Medicin_Inventory.dto;

import java.time.LocalDate;

public record BatchRequest(String batchNumber, Integer quantity, LocalDate expiryDate) {
}
