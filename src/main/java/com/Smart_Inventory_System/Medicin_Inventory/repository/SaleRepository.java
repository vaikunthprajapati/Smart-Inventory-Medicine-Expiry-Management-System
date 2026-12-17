package com.Smart_Inventory_System.Medicin_Inventory.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.Smart_Inventory_System.Medicin_Inventory.entity.Sale;

public interface SaleRepository extends JpaRepository<Sale, Long> {

    List<Sale> findAllByOrderBySaleDateTimeDesc();

    List<Sale> findBySaleDateTimeGreaterThanEqualAndSaleDateTimeLessThanOrderBySaleDateTimeDesc(
            LocalDateTime start, LocalDateTime end);
}
