package com.Smart_Inventory_System.Medicin_Inventory.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.Smart_Inventory_System.Medicin_Inventory.entity.SaleDetail;

public interface SaleDetailRepository extends JpaRepository<SaleDetail, Long> {

    List<SaleDetail> findBySale_IdOrderByIdAsc(Long saleId);
}
