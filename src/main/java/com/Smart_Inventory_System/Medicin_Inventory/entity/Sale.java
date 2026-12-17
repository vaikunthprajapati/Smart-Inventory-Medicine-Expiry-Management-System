package com.Smart_Inventory_System.Medicin_Inventory.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Sale {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDateTime saleDateTime;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    public Sale() {
    }

    public Sale(LocalDateTime saleDateTime, BigDecimal totalAmount) {
        this.saleDateTime = saleDateTime;
        this.totalAmount = totalAmount;
    }

    public Long getId() {
        return id;
    }

    public LocalDateTime getSaleDateTime() {
        return saleDateTime;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }
}
