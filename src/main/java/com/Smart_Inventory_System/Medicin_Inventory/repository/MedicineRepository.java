package com.Smart_Inventory_System.Medicin_Inventory.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.Smart_Inventory_System.Medicin_Inventory.entity.Medicine;

public interface MedicineRepository extends JpaRepository<Medicine, Long> {
}
