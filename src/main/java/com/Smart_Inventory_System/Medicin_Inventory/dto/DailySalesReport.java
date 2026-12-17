package com.Smart_Inventory_System.Medicin_Inventory.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record DailySalesReport(LocalDate date, int saleCount, BigDecimal totalSales, List<SaleResponse> sales) {
}
