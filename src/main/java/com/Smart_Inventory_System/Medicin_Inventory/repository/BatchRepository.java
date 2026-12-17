package com.Smart_Inventory_System.Medicin_Inventory.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.Smart_Inventory_System.Medicin_Inventory.entity.Batch;

public interface BatchRepository extends JpaRepository<Batch, Long> {

    List<Batch> findByMedicine_IdOrderByExpiryDateAscIdAsc(Long medicineId);

    List<Batch> findAllByOrderByExpiryDateAscIdAsc();
}
