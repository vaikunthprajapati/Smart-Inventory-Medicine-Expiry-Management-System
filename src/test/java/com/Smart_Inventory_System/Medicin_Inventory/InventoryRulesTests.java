package com.Smart_Inventory_System.Medicin_Inventory;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import com.Smart_Inventory_System.Medicin_Inventory.dto.BatchRequest;
import com.Smart_Inventory_System.Medicin_Inventory.dto.MedicineRequest;
import com.Smart_Inventory_System.Medicin_Inventory.dto.MedicineResponse;
import com.Smart_Inventory_System.Medicin_Inventory.dto.SaleLineRequest;
import com.Smart_Inventory_System.Medicin_Inventory.dto.SaleRequest;
import com.Smart_Inventory_System.Medicin_Inventory.dto.SaleResponse;
import com.Smart_Inventory_System.Medicin_Inventory.service.MedicineService;
import com.Smart_Inventory_System.Medicin_Inventory.service.SalesService;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:inventory-rules;DB_CLOSE_DELAY=-1",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
class InventoryRulesTests {

    @Autowired
    private MedicineService medicineService;

    @Autowired
    private SalesService salesService;

    @Test
    void saleUsesSoonestExpiringUnexpiredBatchFirst() {
        MedicineResponse medicine = newMedicine("Expiry order");
        medicineService.addBatch(medicine.id(), new BatchRequest(
                "EARLIER", 3, LocalDate.now().plusDays(10)));

        SaleResponse sale = salesService.create(new SaleRequest(
                List.of(new SaleLineRequest(medicine.id(), 4))));

        assertEquals(2, sale.items().size());
        assertEquals("EARLIER", sale.items().get(0).batchNumber());
        assertEquals(3, sale.items().get(0).quantity());
        assertEquals(1, sale.items().get(1).quantity());
        assertEquals(0, sale.totalAmount().compareTo(new BigDecimal("8.00")));
    }

    @Test
    void saleDoesNotUseExpiredStock() {
        MedicineResponse medicine = medicineService.create(new MedicineRequest(
                uniqueName("Expired medicine"), "Test", "Test",
                new BigDecimal("2.00"), 0, "OLD", 5, LocalDate.now().minusDays(1)));

        assertThrows(IllegalArgumentException.class, () -> salesService.create(new SaleRequest(
                List.of(new SaleLineRequest(medicine.id(), 1)))));

        MedicineResponse unchanged = medicineService.getById(medicine.id());
        assertEquals(5, unchanged.totalQuantity());
        assertEquals(0, unchanged.availableQuantity());
    }

    private MedicineResponse newMedicine(String name) {
        return medicineService.create(new MedicineRequest(
                uniqueName(name), "Test", "Test",
                new BigDecimal("2.00"), 0, "LATER", 2, LocalDate.now().plusDays(30)));
    }

    private String uniqueName(String prefix) {
        return prefix + " " + UUID.randomUUID();
    }
}
