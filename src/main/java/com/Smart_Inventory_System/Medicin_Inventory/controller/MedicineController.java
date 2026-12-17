package com.Smart_Inventory_System.Medicin_Inventory.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.Smart_Inventory_System.Medicin_Inventory.dto.BatchRequest;
import com.Smart_Inventory_System.Medicin_Inventory.dto.BatchResponse;
import com.Smart_Inventory_System.Medicin_Inventory.dto.MedicineRequest;
import com.Smart_Inventory_System.Medicin_Inventory.dto.MedicineResponse;
import com.Smart_Inventory_System.Medicin_Inventory.service.MedicineService;

@RestController
@RequestMapping("/api/medicines")
public class MedicineController {

    private final MedicineService medicineService;

    public MedicineController(MedicineService medicineService) {
        this.medicineService = medicineService;
    }

    @PostMapping
    public MedicineResponse create(@RequestBody MedicineRequest request) {
        return medicineService.create(request);
    }

    @GetMapping
    public List<MedicineResponse> getAll() {
        return medicineService.getAll();
    }

    @GetMapping("/{id}")
    public MedicineResponse getById(@PathVariable Long id) {
        return medicineService.getById(id);
    }

    @PutMapping("/{id}")
    public MedicineResponse update(@PathVariable Long id, @RequestBody MedicineRequest request) {
        return medicineService.update(id, request);
    }

    @PostMapping("/{id}/batches")
    public BatchResponse addBatch(@PathVariable Long id, @RequestBody BatchRequest request) {
        return medicineService.addBatch(id, request);
    }

    @GetMapping("/low-stock")
    public List<MedicineResponse> getLowStock() {
        return medicineService.getLowStock();
    }

    @GetMapping("/expiring")
    public List<BatchResponse> getExpiring(@RequestParam(defaultValue = "30") int days) {
        return medicineService.getExpiring(days);
    }
}
