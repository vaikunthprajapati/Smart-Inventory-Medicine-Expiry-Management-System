package com.Smart_Inventory_System.Medicin_Inventory.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.Smart_Inventory_System.Medicin_Inventory.dto.DailySalesReport;
import com.Smart_Inventory_System.Medicin_Inventory.dto.SaleRequest;
import com.Smart_Inventory_System.Medicin_Inventory.dto.SaleResponse;
import com.Smart_Inventory_System.Medicin_Inventory.service.SalesService;

@RestController
@RequestMapping("/api")
public class SalesController {

    private final SalesService salesService;

    public SalesController(SalesService salesService) {
        this.salesService = salesService;
    }

    @PostMapping("/sales")
    public SaleResponse createSale(@RequestBody SaleRequest request) {
        return salesService.create(request);
    }

    @GetMapping("/sales")
    public List<SaleResponse> getSales() {
        return salesService.getAll();
    }

    @GetMapping("/reports/daily-sales")
    public DailySalesReport getDailySales(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return salesService.getDailyReport(date == null ? LocalDate.now() : date);
    }
}
