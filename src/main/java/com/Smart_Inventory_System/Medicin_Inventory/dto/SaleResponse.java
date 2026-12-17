package com.Smart_Inventory_System.Medicin_Inventory.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record SaleResponse(Long id, LocalDateTime saleDateTime, BigDecimal totalAmount, List<SaleDetailResponse> items) {
}
