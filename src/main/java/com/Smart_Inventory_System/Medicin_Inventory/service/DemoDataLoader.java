package com.Smart_Inventory_System.Medicin_Inventory.service;

import java.math.BigDecimal;
import java.time.LocalDate;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.Smart_Inventory_System.Medicin_Inventory.dto.MedicineRequest;
import com.Smart_Inventory_System.Medicin_Inventory.repository.MedicineRepository;

@Component
public class DemoDataLoader implements CommandLineRunner {

    private final MedicineRepository medicineRepository;
    private final MedicineService medicineService;

    public DemoDataLoader(MedicineRepository medicineRepository, MedicineService medicineService) {
        this.medicineRepository = medicineRepository;
        this.medicineService = medicineService;
    }

    @Override
    public void run(String... args) {
        if (medicineRepository.count() > 0) {
            return;
        }

        medicineService.create(new MedicineRequest(
                "Paracetamol 500 mg", "Demo Pharma", "Pain relief",
                new BigDecimal("2.50"), 20, "PAR-1001", 120, LocalDate.now().plusDays(180)));
        medicineService.create(new MedicineRequest(
                "Cetirizine 10 mg", "Demo Pharma", "Allergy",
                new BigDecimal("3.00"), 15, "CET-2001", 8, LocalDate.now().plusDays(60)));
        medicineService.create(new MedicineRequest(
                "Amoxicillin 250 mg", "Demo Pharma", "Antibiotic",
                new BigDecimal("6.75"), 10, "AMX-3001", 40, LocalDate.now().plusDays(20)));
    }
}
